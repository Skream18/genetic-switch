// Card deck per scene: h = headline, s = supporting line, icon, t = structure(s) to highlight in 3D.
const c = (icon, h, s, t) => ({ icon, h, s, t });
export const CARDS = {
  intro: [
    c('cell', 'Bacteria sense their environment', 'Gene expression changes when conditions change.', 'dna'),
    c('energy', 'Not every gene stays on', 'Making unused proteins wastes energy.', 'dna'),
    c('key', 'Regulation decides when genes are expressed', 'Proteins and RNA switch transcription up or down.', 'dna'),
    c('dna', 'Operons switch related genes together', 'One control region, several genes, one mRNA.', 'dna')],
  operon: [
    c('dna', 'A group of genes, one switch', 'Related genes are regulated together.', ['s1', 's2', 's3']),
    c('arrow', 'Structural genes share one pathway', 'They are transcribed as one mRNA.', ['s1', 's2', 's3']),
    c('bolt', 'Promoter: where {pol|RNA polymerase} binds', 'Transcription starts from here.', 'prom'),
    c('lock', '{op|Operator}: where a {rep|repressor} can bind', 'A bound repressor blocks transcription.', 'op'),
    c('key', 'The regulatory gene sits separately', 'It has its own promoter and encodes the regulator protein.', 'lacI')],
  lac: [
    c('dna', 'Three genes, one lactose job', '*lacZ*, *lacY* and *lacA* are transcribed together.', ['lacZ', 'lacY', 'lacA']),
    c('cut', '*lacZ* cuts {lac|lactose}, *lacY* imports it', 'β-galactosidase and lactose permease do the work.', ['lacZ', 'lacY']),
    c('key', '*lacI* is a separate gene', 'It is a regulatory gene, not a structural gene.', 'lacI')],
  off: [
    c('stop', 'No lactose, no transcription', 'The cell does not build enzymes it cannot use.', ['lacZ', 'lacY', 'lacA']),
    c('lock', '{rep|LacI} binds the {op|operator}', 'The repressor protein grips its DNA site.', ['rep', 'op']),
    c('stop', '{pol|RNA polymerase} is blocked', 'It cannot start productive transcription.', 'pol'),
    c('down', 'Structural genes stay largely silent', 'Only rare, low-level transcripts escape.', ['lacZ', 'lacY', 'lacA'])],
  inducer: [
    c('key', '{allo|Allolactose} is the real inducer', 'Made from lactose, but not the same molecule.', 'allo'),
    c('swap', 'Binding changes the shape of {rep|LacI}', 'Its grip on the operator weakens.', 'rep'),
    c('up', 'Repressor leaves the {op|operator}', 'RNA polymerase can now transcribe the genes.', 'op'),
    c('loop', 'Binding is reversible, not destructive', 'When allolactose leaves, LacI can bind DNA again.', 'rep')],
  cap: [
    c('up', 'Low glucose raises {cap|cAMP}', 'Less glucose uptake means more cAMP is made.', 'camp'),
    c('key', '{cap|cAMP} activates {cap|CAP}', 'CAP changes shape when cAMP binds.', 'cap'),
    c('dna', '{cap|CAP-cAMP} binds its DNA site', 'The site sits just upstream of the promoter.', ['cap', 'capsite']),
    c('bolt', '{pol|RNA polymerase} binds better', 'So transcription rises once repression is relieved.', 'pol')],
  four: [
    c('grid', 'Only one condition gives HIGH expression', 'Two switches must agree.', 'D'),
    c('up', 'Glucose absent + lactose present', 'CAP-cAMP is bound and LacI is off the operator.', 'D'),
    c('lock', 'Lactose absent: repression wins', 'Whatever the glucose level.', ['A', 'B'])],
  trp: [
    c('dna', 'Five genes build {trp|tryptophan}', '*trpE*, *trpD*, *trpC*, *trpB*, *trpA*.', ['trpE', 'trpD', 'trpC', 'trpB', 'trpA']),
    c('up', 'Normally ON when tryptophan is scarce', 'The cell must make its own.', 'prom'),
    c('down', 'Repressed when tryptophan is abundant', 'No need to make what is already there.', 'op')],
  trpneg: [
    c('key', '{trp|Tryptophan} is a {trp|corepressor}', 'The end product helps shut down its own pathway.', 'trpm'),
    c('swap', 'It activates the {rep|repressor}', 'TrpR alone cannot hold the operator.', 'rep'),
    c('lock', 'Active {rep|repressor} binds the {op|operator}', 'RNA polymerase can no longer start.', ['rep', 'op']),
    c('scale', '*trp* is repressible; *lac* is inducible', 'One is switched off, the other is switched on.', 'op')],
  atten: [
    c('ribo', 'Translation steers transcription', 'Possible because bacterial transcription and translation are coupled.', ['ribo', 'pol']),
    c('loop', 'Low Trp: ribosome stalls', '2–3 {rna|antiterminator} forms, and transcription continues.', ['r2', 'r3']),
    c('stop', 'High Trp: ribosome moves on', '3–4 terminator forms, and transcription stops early.', ['r3', 'r4']),
    c('swap', '2–3 and 3–4 are mutually exclusive', 'Region 3 can only pair with one partner.', 'r3')],
  compare: [
    c('scale', 'Inducible vs repressible', 'Both use a repressor, with opposite logic.', ['lacop', 'trpop']),
    c('down', '*lac*: normally OFF', 'It breaks down a sugar that is only sometimes there.', 'lacop'),
    c('up', '*trp*: normally ON', 'It builds an amino acid the cell always needs.', 'trpop'),
    c('key', '{allo|Inducer} vs {trp|corepressor}', 'Allolactose removes a repressor. Tryptophan activates one.', ['lacrep', 'trprep'])],
  mut: [
    c('mut', 'Regulatory mutations change control', 'When and how much the genes are transcribed.', ['op', 'prom', 'lacI']),
    c('cut', 'Structural mutations change the protein', 'Control still works, but an enzyme is lost or altered.', 'lacZ'),
    c('bolt', 'Constitutive expression: always on', 'For example *lacI*⁻ or *lacO*ᶜ.', 'op')],
  quiz: [c('q', 'Test yourself', 'Five questions on gene regulation.')],
  recap: [
    c('lock', 'Negative control', '{rep|Repressors} regulate transcription.'), c('bolt', 'Positive control', '{cap|Activators} increase transcription.'),
    c('ribo', 'Attenuation', 'Translation influences transcription termination.'),
    c('cell', 'Bacteria do not express every gene continuously', 'They regulate expression according to environmental and metabolic conditions.')],
};
export const NOTES = {
  intro: ['Let the journey play without talking over it. Start speaking once the title appears.', 'Ask the class: if you had thousands of genes and limited energy, would you run all of them at once?', '*E. coli* has roughly 4,000 genes. There is no nucleus, so DNA, ribosomes and mRNA share one compartment. That fact matters again in the attenuation scene.'],
  operon: ['Click the regions from left to right. Keep returning to one idea: one promoter controls several genes.', 'Point out the gap between the regulatory gene and the operon. The regulator is a protein, so it can diffuse to its site. This is why it acts in trans.', 'Gene lengths are shortened. Real structural genes are hundreds to thousands of base pairs long.'],
  lac: ['Click *lacZ* to show lactose being split. Click the operator to preview repression.', '*lacA* encodes thiogalactoside transacetylase. It is not needed for growth on lactose, and its role is thought to be detoxification.', 'In the real operon the operator overlaps the transcription start region. It is drawn beside the promoter so both can be seen.'],
  off: ['Say "largely silent", not "zero". A few transcripts escape, so a little permease and β-galactosidase is always present. The next scene depends on this.', 'LacI is a tetramer. Two of its four DNA-binding heads grip the main operator here. The other pair can reach an additional operator and loop the DNA.', 'Click the repressor or operator if someone asks how the block works.'],
  inducer: ['This is the key scene. Lactose is the substrate. Allolactose is the inducer. β-galactosidase makes allolactose from lactose.', 'Watch the two heads of LacI spread apart. The repressor is not destroyed, and at the end one allolactose leaves and returns to show that binding is reversible.', 'Common exam error: "lactose binds the repressor".'],
  cap: ['Point at the two gauges. When glucose falls, cAMP rises.', 'The glucose transport system controls adenylate cyclase, so cAMP reflects glucose uptake. CAP is also called CRP.', 'Real CAP bends its DNA site sharply, by about 80 to 90 degrees. The model keeps the DNA straight for clarity.', 'Repression is already relieved in this scene. CAP-cAMP alone does not switch the operon on.'],
  four: ['Before clicking, ask the class to predict each chamber.', 'B is the one most people miss: CAP-cAMP is bound, but LacI still blocks.', 'Use Compare levels for the chart. The bar heights are conceptual. In real cells the span from repressed to fully active is many hundred-fold.', 'With glucose present, lactose uptake is also reduced (inducer exclusion). This adds to the low level in C.'],
  trp: ['The DNA dissolves and re-forms, now in warm light. Same logic, new purpose: this operon builds something.', 'Click the genes to follow the pathway from chorismate to tryptophan.', '*trpR* is drawn far away because it sits elsewhere on the chromosome. The *trp* operator lies within the promoter region.'],
  trpneg: ['Use the two buttons to switch tryptophan between scarce and abundant.', 'Compare with *lac*: there a small molecule takes the repressor off. Here a small molecule puts it on.', 'The term "aporepressor" means TrpR without tryptophan.'],
  atten: ['Run Low Trp first, then High Trp. Follow region 3 and ask who its partner is.', 'Low Trp: little charged tRNA-Trp, so the ribosome stalls at two adjacent Trp codons in region 1. Region 2 is free to pair with 3.', 'High Trp: the ribosome reaches the stop codon and covers part of region 2. Region 3 pairs with 4. The hairpin plus the run of U releases RNA polymerase.', 'This works only because transcription and translation are coupled. Eukaryotes separate them with a nucleus.'],
  compare: ['Toggle the small molecules below the model and ask for a prediction each time.', 'Both repressors give negative control. The difference is which form of the repressor can bind DNA.', 'Catabolic pathways are often inducible, biosynthetic pathways are often repressible.'],
  mut: ['Let the class predict the result before each click.', 'Cis or trans: *lacO*ᶜ affects only the DNA it sits on. *lacI*⁻ can be rescued by a working *lacI* elsewhere, because LacI diffuses.', 'The table assumes glucose is absent, so ON means HIGH.'],
  quiz: ['Click an answer, or press 1 to 4. Each answer plays a short 3D explanation.', 'Give the class ten seconds before you click.'],
  recap: ['Let the camera travel out before you speak.', 'End with the three ideas in order: repressors, activators, attenuation. Then link back to the first question about energy.'],
};
export const QUIZ = [
  { q: 'Which molecule binds LacI and releases it from the operator?', a: ['Glucose', 'Allolactose', 'cAMP', 'Tryptophan'], ok: 1, why: 'Allolactose is the inducer. It is made from lactose by β-galactosidase.', m: 'allo' },
  { q: 'Glucose is absent and lactose is absent. What is the *lac* operon doing?', a: ['OFF, because LacI still blocks the operator', 'HIGH, because CAP-cAMP is bound', 'LOW, because cAMP is low', 'HIGH, because allolactose is present'], ok: 0, why: 'CAP-cAMP is bound, but without allolactose the repressor stays on. Repression wins.', m: 'condB' },
  { q: 'What does tryptophan do in repression of the *trp* operon?', a: ['It destroys the TrpR protein', 'It acts as an inducer', 'It acts as a corepressor that activates TrpR', 'It binds directly to RNA polymerase'], ok: 2, why: 'TrpR binds the operator only when tryptophan is bound to it.', m: 'trpr' },
  { q: 'Tryptophan is scarce. Which structure forms in the leader RNA?', a: ['3–4 terminator, transcription stops', '2–3 antiterminator, transcription continues', 'Both hairpins at once', 'No pairing, the ribosome falls off'], ok: 1, why: 'The ribosome stalls in region 1, so region 2 pairs with 3 and region 4 is left alone.', m: 'leader' },
  { q: 'A mutation stops the *lac* operator from binding LacI (*lacO*ᶜ). What happens?', a: ['The operon can never be switched on', 'β-galactosidase loses its activity', 'cAMP can no longer bind CAP', 'The genes are transcribed even without lactose'], ok: 3, why: 'This is constitutive expression. LacI is normal but has no site to hold.', m: 'oc' },
];
