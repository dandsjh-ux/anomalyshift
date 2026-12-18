// Rules and narration for the Year 3/4 version: difficulty per night, shop upgrades and the narrator's lines.
// Pure data (no DOM) so tools/gen-audio.mjs can import it too.
import { CHARACTERS, ITEMS, MONSTER_NOTES, DEFS, plainNote } from './content.js';

// Difficulty per night. 8+ is endless "nightmare" that keeps scaling.
// hard: chance of the harder note, choices: pictures in the tray, close: how many wrong pictures come from the same family,
// patience: seconds before a customer gives up (0 = no timer), reads: times a note can be read aloud (0 = no limit),
// delay: [min, max] seconds you must WATCH the camera before a monster's disguise drops, hide: how often it slips back on,
// mnote: chance a monster writes an impossible note, darks: blackouts, swap: chance a customer is replaced in the dark,
// peeps: anomalies that peep out of the aisles, stalk: monsters that creep closer each time you look at the TV,
// lunge: chance the monster jumps at the camera, scares: small spooky moments between customers
const NIGHTS = [
  null,
  { customers: 4, hard: 0, choices: 4, close: 1, patience: 0, reads: 0, anomaly: 0, delay: [0, 0], hide: 0, mnote: 0, darks: 0, swap: 0, noise: 0.12, peeps: 1, stalk: 0, lunge: 0, scares: 0 },
  { customers: 5, hard: 0.2, choices: 4, close: 2, patience: 0, reads: 0, anomaly: 0.4, delay: [2, 3], hide: 0, mnote: 0, darks: 1, swap: 0, noise: 0.22, peeps: 2, stalk: 0, lunge: 0, scares: 1 },
  { customers: 6, hard: 0.5, choices: 5, close: 3, patience: 120, reads: 4, anomaly: 0.4, delay: [2, 4], hide: 0, mnote: 0.6, darks: 1, swap: 0, noise: 0.3, peeps: 2, stalk: 1, lunge: 0.4, scares: 1 },
  { customers: 6, hard: 0.8, choices: 5, close: 3, patience: 105, reads: 3, anomaly: 0.42, delay: [2.5, 5], hide: 0, mnote: 0.5, darks: 1, swap: 0.5, noise: 0.36, peeps: 3, stalk: 1, lunge: 0.4, scares: 2 },
  { customers: 7, hard: 1, choices: 6, close: 4, patience: 95, reads: 3, anomaly: 0.45, delay: [3, 6], hide: 0.5, mnote: 0.45, darks: 2, swap: 0.5, noise: 0.42, peeps: 3, stalk: 2, lunge: 0.45, scares: 2 },
  { customers: 7, hard: 1, choices: 6, close: 5, patience: 85, reads: 2, anomaly: 0.45, delay: [3.5, 7], hide: 0.8, mnote: 0.45, darks: 2, swap: 0.6, noise: 0.48, peeps: 4, stalk: 2, lunge: 0.5, scares: 2 },
  { customers: 8, hard: 1, choices: 6, close: 5, patience: 75, reads: 2, anomaly: 0.5, delay: [4, 8], hide: 1, mnote: 0.4, darks: 2, swap: 0.6, noise: 0.52, peeps: 5, stalk: 2, lunge: 0.5, scares: 3 },
];
export const STORY_NIGHTS = 7;
export const WATCH_SECONDS = 8; // the narrator promises that every disguise drops within this many seconds
export function nightConfig(n) {
  if (n <= STORY_NIGHTS) return { ...NIGHTS[n], n };
  const k = n - STORY_NIGHTS; // nightmare scaling
  return {
    ...NIGHTS[STORY_NIGHTS], n, customers: Math.min(11, 8 + k), patience: Math.max(50, 72 - 4 * k), anomaly: Math.min(0.6, 0.5 + 0.02 * k),
    reads: k > 2 ? 1 : 2, darks: Math.min(4, 2 + Math.floor(k / 2)), noise: Math.min(0.7, 0.54 + 0.03 * k), peeps: 6, stalk: 3, nightmare: true,
  };
}

// shop upgrades. kind: 'help' changes the game, 'deco' is decoration
export const UPGRADES = [
  { id: 'torch', name: 'Torch', icon: '1f526', price: [15], kind: 'help' },
  { id: 'heart', name: 'Extra heart', icon: '2764', price: [20, 35], kind: 'help' },
  { id: 'camera', name: 'Better camera', icon: '1f4fa', price: [25, 40], kind: 'help' },
  { id: 'lamp', name: 'Big switch', icon: '1f506', price: [15], kind: 'help' },
  { id: 'parrot', name: 'Clue parrot', icon: '1f99c', price: [30], kind: 'help' },
  { id: 'reader', name: 'Story book', icon: '1f4d6', price: [20], kind: 'help' },
  { id: 'sweets', name: 'Free sweets', icon: '1f36c', price: [25], kind: 'help' },
  { id: 'cat', name: 'Shop cat', icon: '1f408-200d-2b1b', price: [35], kind: 'help' },
  { id: 'radio', name: 'Radio', icon: '1f4fb', price: [10], kind: 'deco' },
  { id: 'flowers', name: 'Flowers', icon: '1f33b', price: [8], kind: 'deco' },
  { id: 'lights', name: 'Fairy lights', icon: '2728', price: [12], kind: 'deco' },
  { id: 'balloons', name: 'Balloons', icon: '1f388', price: [8], kind: 'deco' },
];

// narration (audio/<id>.mp3)
export const LINES = {
  title: 'Welcome to Anomaly Store. This is the night shift.',
  intro: 'Every customer carries a note that describes one thing. Read it carefully, and work out what they want. But be careful. Some of your customers are not customers at all.',
  choose: 'Choose a night.',
  nightmare: 'Nightmare night. Good luck.',
  t_note: 'Here is your first customer. Read the whole note. It does not say the name of the thing, so you must use the clues.',
  t_word: 'Words with dots under them are tricky. Tap one to find out what it means.',
  t_read: 'If you get stuck, tap the green button to hear the note.',
  t_find: 'Now tap the thing that matches every clue.',
  t_give: 'If you are sure, tap Give.',
  t_cam: 'Always check the camera before you give anybody anything. Tap the TV.',
  t_cam_ok: 'This one looks normal. Go back and read the note.',
  t_monster: 'Look at the screen! That is an anomaly. It is only pretending to be a customer.',
  t_alarm: 'Never serve it. Press the red alarm!',
  t_delay: 'The anomalies have learned a new trick. They can fool the camera for a few seconds. Keep watching the screen until the counter reaches eight.',
  t_mnote: 'Anomalies are not good at writing. If a note makes no sense at all, do not serve them. Press the alarm!',
  t_limit: 'From tonight, you can only hear a few notes read aloud, so save them for the hardest ones.',
  t_hurry: 'Customers will not wait for ever. Keep an eye on the bar under the note.',
  t_dark: 'The lights have gone out! Tap the switch, quickly!',
  t_torch: 'Use your torch! Shine it at the eyes!',
  t_swap: 'The lights are back. But is that still the same customer? Check the camera again.',
  t_static: 'The camera has lost its signal. Tap the screen to fix it.',
  t_peep: 'Did you see that? Something is hiding in the aisles. Tap it to scare it away!',
  t_parrot: 'If you are stuck, tap the parrot. It will light up the best clues.',
  good_1: 'Excellent reading!',
  good_2: 'Yes! You found every clue.',
  good_3: 'That is exactly what they wanted.',
  good_4: 'Brilliant detective work!',
  wrong_1: 'That does not match every clue. Look at the words that are glowing.',
  wrong_2: 'Not that one. Listen to the note again.',
  wrong_3: 'They have given up and gone home.',
  eaten: 'Oh no! That was an anomaly. Check the camera, and keep watching.',
  eaten_note: 'Oh no! Read that note again. It made no sense. Only anomalies write notes like that.',
  eaten_wait: 'Oh no! The anomaly got tired of waiting.',
  eaten_dark: 'Oh no! Something got you in the dark.',
  caught_1: 'You caught an anomaly!',
  caught_2: 'It is gone. Good work.',
  caught_note: 'Well spotted! That note made no sense at all.',
  wrong_alarm: 'Oh dear. That was a real customer. Watch the camera for longer next time.',
  bye_wait: 'They got tired of waiting and went home.',
  dark_fixed: 'Phew. The lights are back.',
  shoo_1: 'It ran away!',
  shoo_2: 'Good eyes!',
  whisper_1: 'I can see you.',
  whisper_2: 'Behind you.',
  whisper_3: 'Let me in.',
  night_done: 'The sun is coming up. You survived the night!',
  game_over: 'The anomalies have taken over the shop. Let us try that night again.',
  shop_open: 'Spend your coins here. Tap a picture to find out what it does.',
  need_coins: 'You need more coins for that.',
  bought: 'It is yours!',
  up_torch: 'A torch. Shine it at the eyes when the lights go out, and they will back away.',
  up_heart: 'An extra heart. You can make one more mistake.',
  up_camera: 'A better camera. The picture is clearer, and disguises drop sooner.',
  up_lamp: 'A big switch. The lights come back on with one tap.',
  up_parrot: 'A clever parrot. Once for each customer, it can light up the best clues in the note.',
  up_reader: 'A story book. You can hear two more notes read aloud every night.',
  up_sweets: 'Free sweets. Customers are happy to wait for longer.',
  up_cat: 'A shop cat. It often hisses at anomalies.',
  up_radio: 'A radio. It plays happy music.',
  up_flowers: 'Pretty flowers for your shop.',
  up_lights: 'Fairy lights for your shop.',
  up_balloons: 'Balloons for your shop.',
};
const NUMS = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'];
for (let i = 1; i <= STORY_NIGHTS; i++) LINES['night_' + i] = `Night ${NUMS[i]}.`;

// every spoken clip: { id, text, voice? }
export function allClips() {
  const out = Object.entries(LINES).map(([id, text]) => ({ id, text }));
  for (const it of ITEMS) {
    // the voice model takes a bare "Lemon." for another language
    out.push({ id: 'i_' + it.id, text: it.id === 'lemon' ? 'That is a lemon.' : it.name[0].toUpperCase() + it.name.slice(1) + '.' });
    it.n.forEach((s, k) => out.push({ id: `n_${it.id}_${k + 1}`, text: plainNote(s) }));
  }
  for (const m of MONSTER_NOTES) out.push({ id: 'n_' + m.id, text: plainNote(m.n) });
  for (const [w, text] of Object.entries(DEFS)) out.push({ id: 'd_' + w, text });
  for (const c of CHARACTERS) c.hi.forEach(([text], k) => out.push({ id: `c_${c.id}_${k + 1}`, text, voice: c.tts }));
  return out;
}
