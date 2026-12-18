// Joins the clips into three files plus an index, for hosts that limit the number of files (the claude.ai page).
// Writes packs/pack.json and packs/{voice,notes,words}.mp3: publish them into audio/ in place of the single clips.
// The game uses audio/pack.json when it exists and single clips when it does not. Usage: node tools/pack-audio.mjs
import fs from 'node:fs';
import { allClips } from '../js/nights.js';
const root = new URL('..', import.meta.url);
fs.mkdirSync(new URL('packs/', root), { recursive: true });
const index = {}, parts = { voice: [], notes: [], words: [] }, size = { voice: 0, notes: 0, words: 0 };
for (const { id } of allClips()) {
  const p = id.startsWith('n_') ? 'notes' : /^[id]_/.test(id) ? 'words' : 'voice';
  const b = fs.readFileSync(new URL(`audio/${id}.mp3`, root));
  index[id] = [p, size[p], b.length];
  parts[p].push(b); size[p] += b.length;
}
for (const p in parts) fs.writeFileSync(new URL(`packs/${p}.mp3`, root), Buffer.concat(parts[p]));
fs.writeFileSync(new URL('packs/pack.json', root), JSON.stringify(index));
console.log(size);
