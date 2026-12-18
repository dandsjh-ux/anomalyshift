// Records every spoken clip with OpenRouter's free HeyGen Turbo voice. Writes audio/<id>.mp3 and skips clips that exist.
// Usage: node tools/gen-audio.mjs [id ...]   (named ids are re-recorded; needs OPENROUTER_API_KEY)
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { allClips } from '../js/nights.js';

const run = promisify(execFile);
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'audio');
fs.mkdirSync(OUT, { recursive: true });
const key = process.env.OPENROUTER_API_KEY;
if (!key) throw new Error('OPENROUTER_API_KEY not set');
const NARRATOR = 'nadine', RATE = 44100;
const only = process.argv.slice(2);
const todo = allClips().filter(j => only.length ? only.includes(j.id) : !fs.existsSync(path.join(OUT, j.id + '.mp3')));
console.log(todo.length, 'clips to make');
const sleep = (ms) => new Promise(ok => setTimeout(ok, ms));
const TRIM = 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse';

// the free tier allows 20 requests a minute, so requests start at least 3.2 seconds apart
let nextSlot = 0;
async function slot() {
  const at = Math.max(Date.now(), nextSlot); nextSlot = at + 3200;
  await sleep(at - Date.now());
}

async function tts(j) {
  for (let attempt = 0; attempt < 8; attempt++) {
    try {
      await slot();
      const r = await fetch('https://openrouter.ai/api/v1/audio/speech', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'heygen/heygen-voice-1-turbo:free', input: j.text, voice: j.voice || NARRATOR, response_format: 'pcm' }),
      });
      if (r.ok) {
        const b = Buffer.from(await r.arrayBuffer());
        if (b.length > 4000) return b;
        console.log('empty audio', j.id);
      } else {
        const msg = (await r.text()).slice(0, 300);
        console.log('retry', j.id, r.status, msg);
        if (r.status === 401 || r.status === 402 || /per-day/.test(msg)) throw new Error('STOP ' + msg);
      }
    } catch (e) {
      if (/^STOP/.test(e.message)) throw e;
      console.log('error', j.id, e.message);
    }
    await sleep(5000 * (attempt + 1));
  }
  throw new Error('failed: ' + j.id);
}

async function one(j) {
  const tmp = path.join(OUT, j.id + '.pcm');
  fs.writeFileSync(tmp, await tts(j));
  // whispers are lowered and echoed so they sound as if they come from inside the shelves
  const fx = j.id.startsWith('whisper') ? 'asetrate=37000,aresample=44100,highpass=f=300,aecho=0.8:0.7:60|130:0.45|0.3,' : j.voice ? '' : 'atempo=0.95,';
  await run('ffmpeg', ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', String(RATE), '-ac', '1', '-i', tmp,
    '-filter:a', fx + TRIM + ',apad=pad_dur=0.12', '-ar', '24000', '-ac', '1', '-b:a', '48k', path.join(OUT, j.id + '.mp3')]);
  fs.unlinkSync(tmp);
}

let made = 0, stop = null;
const failed = [], queue = [...todo];
await Promise.all([0, 1, 2, 3].map(async () => {
  while (queue.length && !stop) {
    const j = queue.shift();
    try { await one(j); if (++made % 25 === 0) console.log(made, 'made'); } catch (e) {
      failed.push(j.id); console.log('FAILED', j.id, e.message);
      if (/^STOP/.test(e.message)) stop = e.message;
    }
  }
}));
console.log('done', made, 'failed:', failed.join(' ') || 'none', stop || '');
