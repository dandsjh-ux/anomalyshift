// Content checks: every tricky word has a meaning (and the other way round), real notes never name their item,
// icons exist, families are big enough. --audio also checks that every clip is recorded.
// Usage: node tools/check-data.mjs [--audio]
import fs from 'node:fs';
import { ITEMS, MONSTER_NOTES, DEFS, parseNote, plainNote } from '../js/content.js';
import { UPGRADES, allClips, nightConfig, WATCH_SECONDS } from '../js/nights.js';

const bad = [], used = new Set(), root = new URL('..', import.meta.url);
const has = (p) => fs.existsSync(new URL(p, root));
for (const it of ITEMS) {
  if (!has(`assets/icons/${it.icon}.svg`)) bad.push('icon ' + it.id);
  for (const s of it.n) {
    if ((s.match(/\*/g) || []).length % 2) bad.push('odd * ' + it.id);
    for (const p of parseNote(s)) if (p.def) { used.add(p.def); if (!DEFS[p.def]) bad.push('no meaning: ' + p.def); }
    if (!parseNote(s).some(p => p.key)) bad.push('no clue ' + it.id);
    for (const w of it.name.split(' ')) if (w !== 'and' && new RegExp('\\b' + w.replace(/s$/, ''), 'i').test(plainNote(s))) bad.push(`note names the item: ${it.id}: ${s}`);
  }
}
for (const u of UPGRADES) if (!has(`assets/icons/${u.icon}.svg`)) bad.push('icon ' + u.id);
for (const d in DEFS) if (!used.has(d)) bad.push('unused meaning: ' + d);
for (const m of MONSTER_NOTES) if (m.bait && !ITEMS.some(i => i.id === m.bait)) bad.push('bait ' + m.id);
const g = {};
for (const i of ITEMS) g[i.grp] = (g[i.grp] || 0) + 1;
for (const k in g) if (g[k] < 6) bad.push('small family ' + k);
for (let n = 1; n < 30; n++) if (nightConfig(n).delay[1] > WATCH_SECONDS) bad.push('delay longer than the narrator promises, night ' + n);
const ids = allClips().map(c => c.id);
if (new Set(ids).size !== ids.length) bad.push('duplicate clip ids');
if (process.argv.includes('--audio')) for (const i of ids) if (!has(`audio/${i}.mp3`)) bad.push('no clip ' + i);
const avg = (k) => (ITEMS.reduce((a, i) => a + plainNote(i.n[k]).split(' ').length, 0) / ITEMS.length).toFixed(1);
console.log(`${ITEMS.length} items, ${ids.length} clips, words per note: easier ${avg(0)}, harder ${avg(1)}`);
console.log(bad.length ? bad.join('\n') : 'all good');
process.exit(bad.length ? 1 : 0);
