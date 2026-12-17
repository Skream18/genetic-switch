/* {op|operator} colors a key term; *lacZ* sets a gene name in italics */
export const fmt = s => s.replace(/\{(\w+)\|([^}]+)\}/g, '<span class="k $1">$2</span>').replace(/\*([^*]+)\*/g, '<i>$1</i>').replace(/⁻/g, '<sup>−</sup>').replace(/ᶜ/g, '<sup>c</sup>').replace(/ˢ/g, '<sup>s</sup>');
export const plain = s => s.replace(/\*/g, '').replace(/\{\w+\|([^}]+)\}/g, '$1');
