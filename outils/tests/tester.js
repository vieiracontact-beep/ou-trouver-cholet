global.window = {};
const R = process.argv[2];
require(R + '/data/commerces.js'); require(R + '/js/rayons.js'); require(R + '/js/recherche.js');
const C = window.COMMERCES, presents = new Set(C.map(c => c.k));
const lignes = require('fs').readFileSync(process.argv[3], 'utf8').split('\n').filter(l => l && !l.startsWith('#'));
let ok = 0, ko = [];
for (const l of lignes) {
  const [q, att] = l.split('|'); const attendus = att.split(',');
  const r = window.Recherche.rechercher(q, C);
  const types = r.types.map(t => t.cle.split('=')[1]);
  const possible = attendus.some(a => [...presents].some(p => p.split('=')[1] === a));
  const bon = types.some(t => attendus.includes(t)) || (r.parNom.length && !r.types.length);
  if (bon) ok++;
  else ko.push(`${r.generaliste ? 'INCONNU ' : ''}${q} → [${types.join(', ')}] (attendu ${attendus.join('/')}${possible ? '' : ' — absent de Cholet'}) via ${r.compris.slice(0, 3).join(' / ')}`);
}
console.log(`${ok}/${lignes.length} correctes`); console.log(ko.join('\n'));
