import { intro, operon, lacIntro, off, inducer } from './lac1.js';
import { capScene, four } from './lac2.js';
import { trp, trpneg, atten } from './trp.js';
import { compare, mut, quiz, recap } from './final.js';
import * as M from '../core/molecules.js';

export const SCENES = [intro, operon, lacIntro, off, inducer, capScene, four, trp, trpneg, atten, compare, mut, quiz, recap];
SCENES.warm = k => { for (const f of [M.LacI, M.CAP, M.RNAP, M.TrpR, M.Ribosome, M.BetaGal]) k.add(f()); new M.DNA(M.LAC); new M.DNA(M.TRP); }; // builds and caches the heavy protein surfaces
