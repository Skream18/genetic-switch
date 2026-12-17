// Information panels: name, color, short bullets.
import { C } from '../core/molecules.js';
const p = (name, color, sub, ...b) => ({ name, color, panel: { sub, b } });
const path = (hot) => ({ html: `<div class="path">${['Chorismate', 'Anthranilate', 'PRA', 'CdRP', 'IGP', 'Trp'].map((s, i) => (i ? '→ ' : '') + `<span class="${hot.includes(i) ? 'hot' : ''}">${s}</span>`).join(' ')}</div>` });
const tp = (name, color, sub, hot, ...b) => { const q = p(name, color, sub, ...b); Object.assign(q.panel, path(hot)); return q; };
const PROM = '#b48cff', OP = '#ff6a72', CAPS = '#35c96a';
export const P = {
  generic: {
    lacI: p('Regulatory gene', C.lacI, 'Separate from the operon', 'Encodes the regulator protein, such as a repressor.', 'Has its own promoter.', 'It is not a structural gene.'),
    prom: p('Promoter', PROM, 'Control region', 'RNA polymerase binds here.', 'Sets where transcription starts.', 'One promoter serves all the structural genes.'),
    op: p('Operator', OP, 'Control region', 'A repressor protein can bind here.', 'A bound repressor blocks transcription of every gene downstream.'),
    s1: p('Structural gene 1', C.lacZ, 'Protein-coding gene', 'Encodes one enzyme of the shared pathway.', 'Transcribed with its neighbors on one polycistronic mRNA.'),
    s2: p('Structural gene 2', C.lacY, 'Protein-coding gene', 'Has its own start and stop codons within the shared mRNA.', 'Translated into a separate protein.'),
    s3: p('Structural gene 3', C.lacA, 'Protein-coding gene', 'Regulated together with genes 1 and 2.', 'One switch controls all three.'),
    term: p('Terminator', '#b9c3cf', 'End signal', 'Signals RNA polymerase to stop.', 'The finished mRNA is released.'),
  },
  lac: {
    lacI: p('*lacI* gene', '#e06a86', 'Regulatory gene', 'Encodes LacI, the lac repressor.', 'Has its own promoter and is expressed at a steady, low level.', 'Not a structural gene of the operon.'),
    cap: p('CAP binding site', CAPS, 'Activator site', 'Binds the CAP-cAMP complex.', 'Helps activate transcription.', 'Matters when glucose is low.'),
    prom: p('Promoter (*lacP*)', PROM, 'RNA polymerase site', 'RNA polymerase binds here.', 'Initiates transcription of *lacZ*, *lacY* and *lacA*.', 'A weak promoter on its own, so CAP-cAMP makes a large difference.'),
    op: p('Operator (*lacO*)', OP, 'Repressor site', 'LacI binds here when allolactose is absent.', 'Controls access to transcription.', 'With LacI bound, RNA polymerase cannot transcribe the genes.'),
    lacZ: p('*lacZ*', C.lacZ, 'β-galactosidase', 'Splits lactose into glucose and galactose.', 'Also converts some lactose into allolactose, the inducer.'),
    lacY: p('*lacY*', C.lacY, 'Lactose permease', 'A protein in the inner membrane.', 'Helps transport lactose into the cell, together with protons.'),
    lacA: p('*lacA*', C.lacA, 'Thiogalactoside transacetylase', 'Transfers an acetyl group to certain galactosides.', 'Not essential for using lactose.'),
    term: p('Terminator', '#b9c3cf', 'End signal', 'Signals transcription termination.', 'RNA polymerase releases the mRNA.'),
  },
  rep: p('LacI repressor', C.rep, 'Product of *lacI*', 'A tetramer: two pairs of subunits.', 'Its heads fit the grooves of the operator DNA.', 'Blocks RNA polymerase until allolactose binds.'),
  pol: p('RNA polymerase', '#a968ff', 'Transcribing enzyme', 'Binds the promoter with the help of a sigma factor.', 'Moves along the DNA and builds mRNA.', 'Needs a clear path past the operator.'),
  trp: {
    prom: p('Promoter (*trpP*)', PROM, 'RNA polymerase site', 'RNA polymerase starts here.', 'Drives all five structural genes.'),
    op: p('Operator (*trpO*)', OP, 'Repressor site', 'Binds TrpR only when TrpR carries tryptophan.', 'Lies within the promoter region, so a bound repressor blocks RNA polymerase.'),
    trpL: p('*trpL* leader', C.trpL, 'Attenuation control', 'Encodes a 14-amino-acid leader peptide with two adjacent Trp codons.', 'Its RNA folds into alternative hairpins that decide whether transcription continues.'),
    trpE: tp('*trpE*', C.trpE, 'Anthranilate synthase, component I', [0, 1], 'Works together with TrpD.', 'Starts the pathway: chorismate to anthranilate.'),
    trpD: tp('*trpD*', C.trpD, 'Anthranilate synthase II and phosphoribosyltransferase', [1, 2], 'Supplies ammonia for the first step.', 'Attaches a ribose phosphate to anthranilate.'),
    trpC: tp('*trpC*', C.trpC, 'PRA isomerase and IGP synthase', [2, 3, 4], 'One protein with two activities.', 'Builds the indole ring, giving indole glycerol phosphate.'),
    trpB: tp('*trpB*', C.trpB, 'Tryptophan synthase, β subunit', [4, 5], 'Joins indole and serine to make tryptophan.'),
    trpA: tp('*trpA*', C.trpA, 'Tryptophan synthase, α subunit', [4, 5], 'Cuts indole glycerol phosphate to release indole.', 'Passes indole through a tunnel to the β subunit.'),
    term: p('Terminator', '#b9c3cf', 'End signal', 'Ends transcription after *trpA*.', 'Separate from the attenuator in *trpL*.'),
  },
  trpR: p('*trpR* gene', '#e06a86', 'Regulatory gene, elsewhere on the chromosome', 'Encodes the Trp repressor, TrpR.', 'Not part of the *trp* operon.', 'TrpR reaches the operator by diffusion.'),
  trpRep: p('Trp repressor (TrpR)', C.rep, 'Product of *trpR*', 'A dimer with two tryptophan pockets.', 'Without tryptophan it is an inactive aporepressor.', 'With tryptophan its reading heads fit the operator.'),
};
export const mk = p;
