// One shared "molecular illustration" look: soft half-Lambert light, rim outline, haze that matches the backdrop.
import * as THREE from 'three';

export const G = {
  uTime: { value: 0 },
  uHA: { value: new THREE.Color('#f3d9a6') }, // low haze
  uHB: { value: new THREE.Color('#f8ddc0') }, // high haze
  uHC: { value: new THREE.Color('#a9d3c2') }, // drifting accent haze
  uDensity: { value: 0.02 },
  uShow: { value: 1 },            // background crowd visibility
  uFocus: { value: 26 },          // camera to subject distance (keeps the line of sight clear)
  uTan: { value: 0.36 },
  uAspect: { value: 1.7 },
  uMotion: { value: 1 },          // 0 for prefers-reduced-motion
  uClear: { value: new THREE.Vector3(21, 7.5, 7) },
};

export const HAZE = /* glsl */`
uniform float uTime,uDensity; uniform vec3 uHA,uHB,uHC;
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 haze(vec3 d){float n=vn(d*2.2+uTime*.02),m=vn(d*1.6-7.-uTime*.015);
 vec3 c=mix(uHA,uHB,smoothstep(-.6,.7,d.y+(n-.5)*1.2));return mix(c,uHC,smoothstep(.4,.95,m)*.62);}
`;

const VERT = /* glsl */`
${HAZE}
varying vec3 vN,vV,vC,vP,vH; varying float vF,vS,vD;
uniform float uInflate,uDissolve,uTint,uCoil,uX0,uX1,uFog,uGlow; uniform vec3 uBase;
#ifdef CROWD
attribute vec3 iPos; attribute vec4 iSeed; attribute vec3 iColor; attribute float iScale;
uniform vec3 uClear; uniform float uBox,uShow,uFocus,uTan,uAspect,uSpeed,uMotion,uCut;
mat3 rotA(vec3 a,float t){float c=cos(t),s=sin(t),o=1.-c;
 return mat3(o*a.x*a.x+c,o*a.x*a.y+a.z*s,o*a.x*a.z-a.y*s,o*a.x*a.y-a.z*s,o*a.y*a.y+c,o*a.y*a.z+a.x*s,o*a.x*a.z+a.y*s,o*a.y*a.z-a.x*s,o*a.z*a.z+c);}
#endif
#ifdef LIPID
uniform float uPart,uGrow;
#endif
void main(){
 vec3 p=position,n=normal; vC=mix(uBase,color,uTint); vP=p; vS=clamp((p.x-uX0)/(uX1-uX0),0.,1.);
 if(uCoil>0.){float a=p.x*.55; float e=uCoil*(1.-.2*cos(p.x*.2)); p.y+=sin(a)*3.*e; p.z+=cos(a)*3.*e; p.x*=1.-.45*uCoil;}
 p+=n*uInflate; vec4 w;
#ifdef CROWD
 float t=uTime*uMotion; vec3 sd=iSeed.xyz;
 vec3 c=iPos+(sd-.5)*t*uSpeed;                                                   // slow collective drift
 c+=vec3(sin(t*.11+c.y*.08),sin(t*.09+c.z*.07),cos(t*.1+c.x*.08))*2.2;          // cytoplasmic streaming
 c=mod(c+uBox,2.*uBox)-uBox;
 c+=vec3(sin(t*(1.1+sd.y)+sd.x*40.),sin(t*(1.3+sd.z)+sd.y*40.),sin(t*(.9+sd.x)+sd.z*40.))*.22*min(1.,uSpeed*2.); // Brownian jitter
 float s=iScale*uShow; vec3 q=abs(c)/uBox; s*=smoothstep(1.,.88,max(q.x,max(q.y,q.z)));
 s*=smoothstep(1.,1.3,length(c/uClear));
 vec3 vc=(viewMatrix*vec4(c,1.)).xyz; float d=-vc.z; vec2 nd=vc.xy/(max(d,.1)*uTan)/vec2(uAspect,1.);
 float front=smoothstep(uFocus+2.,uFocus-6.,d); s*=mix(1.,smoothstep(.72,1.15,length(nd*vec2(.85,.95))),front); s*=smoothstep(8.,16.,d)*(1.-uCut*front);
 mat3 R=rotA(normalize(sd-.5+.001),iSeed.w*6.28+t*(.06+.25*uSpeed)*(sd.x-.3));
 w=vec4(c+R*p*s,1.); n=R*n; vC*=iColor; vN=mat3(viewMatrix)*n;
#else
 #ifdef USE_INSTANCING
  mat4 im=instanceMatrix;
  #ifdef LIPID
   vec2 ax=im[3].xy; float l=length(ax)+.001; im[3].xy+=ax/l*uPart*exp(-l*l*.012); p*=uGrow*smoothstep(20.,14.,l);
   im[3].z+=sin(l*.8-uTime*3.)*.35*uPart*.3+sin(ax.x*.7+uTime)*.12+sin(ax.y*.6-uTime*.8)*.12;
  #endif
  w=modelMatrix*im*vec4(p,1.); vN=normalMatrix*mat3(im)*n;
 #else
  if(uDissolve>0.) p+=n*uDissolve*.5+(vec3(vn(p*3.),vn(p*3.+9.),vn(p*3.+19.))-.5)*uDissolve*1.6;
  w=modelMatrix*vec4(p,1.); vN=normalMatrix*n;
 #endif
#endif
 vec4 mv=viewMatrix*w; vV=-mv.xyz; vD=length(vV); vF=1.-exp(-pow(vD*uDensity*uFog,2.)); vH=haze(normalize(w.xyz-cameraPosition));
 gl_Position=projectionMatrix*mv;
}`;

const FRAG = /* glsl */`
${HAZE}
varying vec3 vN,vV,vC,vP,vH; varying float vF,vS,vD;
uniform float uDissolve,uSweep,uGlow,uDim,uOpacity,uSoft,uSpec; uniform vec3 uEdge;
void main(){
 float k=1.;
 if(uDissolve>0.){ float n=vn(vP*2.6)*.7+vn(vP*6.)*.3; k=mix(n*.9+.05,n*.25+.72*(1.-vS),uSweep)-uDissolve; if(k<0.) discard; }
#ifdef OUTLINE
 gl_FragColor=vec4(mix(mix(vC,uEdge,uGlow*.8),vH,max(vF*.8,uDim*.75)),uOpacity);
#else
 vec3 N=normalize(vN),V=normalize(vV); if(!gl_FrontFacing) N=-N;
 vec3 L=normalize(vec3(.35,.85,.55)); float nv=max(dot(N,V),0.); float d=dot(N,L)*.5+.5;
 vec3 b=vC*(.9+.2*vn(vP*3.4));
 vec3 c=b*mix(vec3(.42,.36,.44),vec3(1.16,1.1,1.02),smoothstep(.1,.95,d));
 float f=1.-nv; c+=b*pow(f,2.5)*.35+vec3(1.,.93,.82)*pow(f,4.)*.16;                 // subsurface-style rim
 c+=uSpec*pow(max(dot(N,normalize(L+V)),0.),46.);
 c=mix(c,b*1.25+uEdge*.22,uGlow*.55)+uEdge*uGlow*pow(f,2.)*.5;
 #ifdef CROWD
  float far=smoothstep(26.,64.,vD);
  c*=mix(mix(.5,1.,smoothstep(0.,.38,nv)),1.,far);                                   // painted outline, near only
  c=mix(vH,c,smoothstep(0.,.05+far*.8,nv));                                          // defocused silhouettes, far only
 #endif
 c=mix(c,vH,uSoft*(1.-smoothstep(0.,.9,nv)));
 if(uDissolve>0.) c=mix(uEdge*1.1+.12,c,smoothstep(0.,.1,k));
 c=mix(c,vH,max(vF,uDim*.72));
 gl_FragColor=vec4(c,uOpacity);
#endif
 #include <colorspace_fragment>
}`;

const V = v => ({ value: v });
export function sharedUniforms(o = {}) {
  return {
    uDissolve: V(0), uSweep: V(o.sweep ?? 0), uGlow: V(0), uDim: V(0), uOpacity: V(1), uTint: V(1), uCoil: V(0),
    uX0: V(o.x0 ?? 0), uX1: V(o.x1 ?? 1), uFog: V(o.fog ?? 0.3), uBase: V(new THREE.Color(o.base ?? '#1f6bff')),
    uEdge: V(new THREE.Color(o.edge ?? '#ffffff')), uSoft: V(o.soft ?? 0), uSpec: V(o.spec ?? 0.45),
  };
}
export function molMat(u, opt = {}) {
  return new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, vertexColors: true, defines: opt.defines || {},
    uniforms: { ...G, ...u, uInflate: V(opt.inflate ?? 0), ...(opt.uniforms || {}) },
    side: opt.side ?? THREE.FrontSide, transparent: !!opt.transparent, depthWrite: opt.depthWrite ?? true,
  });
}
export function outlineMat(u, width = 0.055, color = '#2a1420') {
  return new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, vertexColors: true, defines: { OUTLINE: '' },
    uniforms: { ...G, ...u, uInflate: V(width), uTint: V(0), uBase: V(new THREE.Color(color)) }, side: THREE.BackSide,
  });
}
