// Game flow: nights, customers, the sentence note, picture tray, CCTV check (with disguises that take a while to
// drop), alarm, peeping and stalking anomalies, blackouts, jump scares, tutorial, shop/upgrades and saving.
import * as THREE from 'three';
import { CHARACTERS, ITEMS, MONSTER_NOTES, DEFS, parseNote, plainNote } from './content.js';
import { nightConfig, STORY_NIGHTS, UPGRADES, WATCH_SECONDS } from './nights.js';
import { Peeper, Stalker, spotsFor } from './spooks.js';
import { Customer, SPOT } from './customer.js';
import { iconTexture } from './store.js';

const $ = (id) => document.getElementById(id);
const icon = (code) => `assets/icons/${code}.svg`;
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const range = (a, b) => Array.from({ length: b - a }, (_, i) => a + i);
const rnd = (a, b) => a + Math.random() * (b - a);
const SAVE_KEY = 'anomalyStoreY34.v1';
const SCREENS = ['sLoading', 'sTitle', 'sNights', 'sShop', 'sSettings', 'nightIntro', 'sEnd', 'sOver', 'sPause'];

function defaultSave() {
  return { unlocked: 1, coins: 0, up: {}, stars: {}, tut: {}, scare: 'big', mute: false, items: {} };
}

export class Game {
  constructor(world) {
    this.w = world; this.A = world.audio; this.clock = world.clock; this.store = world.store;
    this.save = this.loadSave();
    this.state = 'title';
    this.view = 'front';
    this.flow = 0;
    this.events = {};
    this.cur = null;     // current customer + its round state
    this.demo = null;    // idle customer on the title screen
    this.dark = null;    // blackout state
    this.paused = false;
    this.n = 1;
    this.A.scareBig = this.save.scare !== 'small';
    this.A.setMuted(this.save.mute || this.A.muted);
    this.applyDeco();
    this.bindUI();
    this.buildTeeth();
  }

  // ---------- save ----------
  loadSave() {
    try { return { ...defaultSave(), ...JSON.parse(localStorage.getItem(SAVE_KEY) || '{}') }; } catch (e) { return defaultSave(); }
  }
  persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.save)); } catch (e) { /* private mode */ } }
  up(id) { return this.save.up[id] || 0; }

  // ---------- small helpers ----------
  wait(s) { return this.clock.wait(s); }
  say(id, opts) { return this.A.say(id, opts); }
  emit(name, v) { (this.events[name] || []).forEach(f => f(v)); this.events[name] = []; }
  until(name, timeout = 0) {
    return new Promise(ok => {
      (this.events[name] ||= []).push(ok);
      if (timeout) this.wait(timeout).then(() => ok('timeout'));
    });
  }
  screen(id) { for (const s of SCREENS) $(s).classList.toggle('hidden', s !== id); }
  ui({ hud, card, tray, cam, alarm, sw } = {}) {
    if (hud !== undefined) $('hud').classList.toggle('hidden', !hud);
    if (card !== undefined) $('card').classList.toggle('hidden', !card);
    if (card === false) $('defBox').classList.add('hidden');
    if (tray !== undefined) $('tray').classList.toggle('hidden', !tray);
    if (cam !== undefined) $('btnCam').classList.toggle('hidden', !cam);
    if (alarm !== undefined) $('btnAlarm').classList.toggle('hidden', !alarm);
    if (sw !== undefined) $('btnSwitch').classList.toggle('hidden', !sw);
  }
  pointAt(el, dx = 0.15, dy = 0.55) {
    const h = $('hand');
    if (!el) { h.classList.add('hidden'); this.handEl = null; return; }
    this.handEl = el; this.handOff = [dx, dy];
    h.classList.remove('hidden');
    this.placeHand();
  }
  placeHand() {
    if (!this.handEl) return;
    const r = this.handEl.getBoundingClientRect(), h = $('hand');
    h.style.left = (r.left + r.width * (0.5 + this.handOff[0])) + 'px';
    h.style.top = (r.top + r.height * this.handOff[1]) + 'px';
  }
  floater(text, x, y, color = '#ffe07a') {
    const d = document.createElement('div'); d.className = 'floater'; d.innerHTML = text; d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.color = color;
    document.body.appendChild(d); setTimeout(() => d.remove(), 1400);
  }
  toScreen(v) {
    const p = v.clone().project(this.w.camera);
    return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight };
  }
  addCoins(n, from) {
    this.save.coins = Math.max(0, this.save.coins + n);
    this.coinsNight += n;
    $('coins').textContent = this.save.coins;
    if (from) this.floater(`+${n} <img class="ico" src="${icon('1fa99')}">`, from.x - 30, from.y - 40);
    this.persist();
  }

  // ---------- decorations / upgrades ----------
  applyDeco() {
    const d = this.store.deco;
    d.flowers.visible = !!this.up('flowers');
    d.radio.visible = !!this.up('radio');
    d.balloons.visible = !!this.up('balloons');
    d.lights.visible = !!this.up('lights');
    d.cat.visible = !!this.up('cat');
    d.parrot.visible = !!this.up('parrot');
    this.A.radio = !!this.up('radio');
  }

  // ---------- UI wiring ----------
  bindUI() {
    const on = (id, f) => $(id).addEventListener('click', (e) => { this.A.init(); f(e); });
    on('btnPlay', () => { this.A.tap(); this.firstPlay(); });
    on('btnNights', () => { this.A.tap(); this.openNights(); });
    on('btnShop', () => { this.A.tap(); this.openShop(false); });
    on('btnSettings', () => { this.A.tap(); this.openSettings(); });
    document.querySelectorAll('[data-back]').forEach(b => b.addEventListener('click', () => { this.A.tap(); this.title(); }));
    on('btnSound', () => this.readNote());
    on('bubble', () => this.emit('skip'));
    on('defBox', () => $('defBox').classList.add('hidden'));
    on('btnParrot', () => this.parrot());
    on('btnCam', () => this.toggleCam());
    on('btnAlarm', () => this.alarm());
    on('btnSwitch', () => this.flipSwitch());
    on('btnGive', () => this.giveSelected());
    on('btnHome', () => this.pause(true));
    on('pauseGo', () => this.pause(false));
    on('pauseHome', () => { this.pause(false); this.title(); });
    on('endHome', () => this.title());
    on('endShop', () => this.openShop(true));
    on('endNext', () => this.startNight(this.n + 1));
    on('btnShopGo', () => this.startNight(this.n + 1));
    on('overHome', () => this.title());
    on('overRetry', () => this.startNight(this.n));
    on('setBig', () => { this.save.scare = 'big'; this.A.scareBig = true; this.persist(); this.openSettings(); this.A.growl(false); });
    on('setSmall', () => { this.save.scare = 'small'; this.A.scareBig = false; this.persist(); this.openSettings(); this.A.happy(); });
    on('setSound', () => { this.save.mute = !this.save.mute; this.A.setMuted(this.save.mute); this.persist(); this.openSettings(); this.A.tap(); });
    on('setReset', () => { $('setResetYes').classList.toggle('hidden'); });
    on('setResetYes', () => {
      const keep = { scare: this.save.scare, mute: this.save.mute };
      this.save = { ...defaultSave(), ...keep }; this.persist(); this.applyDeco();
      $('setResetYes').classList.add('hidden'); this.A.whoosh();
    });
    addEventListener('resize', () => this.placeHand());
  }

  buildTeeth() {
    const mk = (top) => {
      let d = '';
      const n = 9, w = 1000 / n;
      for (let i = 0; i < n; i++) {
        const x = i * w, tip = top ? 470 - (i % 2) * 40 : 30 + (i % 2) * 40;
        const base = top ? 370 : 130;
        d += `M${x + 4},${base} L${x + w / 2},${tip} L${x + w - 4},${base} Z `;
      }
      return d;
    };
    $('teethTop').setAttribute('d', mk(true));
    $('teethBot').setAttribute('d', mk(false));
  }

  // ---------- title / menus ----------
  title() {
    this.flow++;
    this.state = 'title';
    this.endDark(true);
    this.clearCustomer();
    this.setView('front');
    this.ui({ hud: false, card: false, tray: false, cam: false, alarm: false, sw: false });
    this.pointAt(null);
    this.screen('sTitle');
    this.A.setMusic('shop');
    this.store.setPower(1);
    this.spawnDemo();
  }
  spawnDemo() {
    if (this.demo) return;
    const def = pick(CHARACTERS);
    const c = new Customer(this.w, def, { anomaly: false, text: plainNote(pick(ITEMS).n[0]) });
    c.group.position.copy(SPOT); c.path = []; c.state = 'idle'; c.setView('front');
    c.noteGroup.visible = true;
    this.demo = { c };
  }
  async firstPlay() {
    this.screen(null);
    if (!this.save.tut.intro) {
      this.save.tut.intro = true; this.persist();
      await this.say('title'); await this.say('intro');
    }
    this.startNight(Math.max(1, this.save.unlocked));
  }
  openNights() {
    const g = $('moonGrid'); g.innerHTML = '';
    const max = Math.max(this.save.unlocked, 1);
    for (let n = 1; n <= STORY_NIGHTS + 1; n++) {
      const nm = n > STORY_NIGHTS;
      const night = nm ? Math.max(STORY_NIGHTS + 1, max) : n;
      const b = document.createElement('button');
      b.className = 'moon' + (night > max ? ' locked' : '') + (nm ? ' nm' : '');
      const stars = this.save.stars[night] || 0;
      b.innerHTML = `<img src="${icon(night > max ? '1f512' : nm ? '1f47b' : '1f319')}" alt=""><span>${night}</span>` +
        `<span class="stars">${[1, 2, 3].map(i => `<img src="${icon('2b50')}" style="opacity:${i <= stars ? 1 : 0.2}">`).join('')}</span>`;
      b.addEventListener('click', () => { this.A.tap(); this.screen(null); this.startNight(night); });
      g.appendChild(b);
    }
    this.screen('sNights');
    this.say('choose');
  }
  openSettings() {
    $('setBig').classList.toggle('on', this.save.scare !== 'small');
    $('setSmall').classList.toggle('on', this.save.scare === 'small');
    $('setSound').querySelector('img').src = icon(this.save.mute ? '1f507' : '1f50a');
    this.screen('sSettings');
  }
  openShop(fromEnd) {
    this.shopFromEnd = fromEnd;
    this.shopSel = null;
    $('btnShopGo').classList.toggle('hidden', !fromEnd);
    this.renderShop();
    this.screen('sShop');
    this.say('shop_open');
  }
  renderShop() {
    $('shopCoins').textContent = this.save.coins;
    const g = $('shopGrid'); g.innerHTML = '';
    for (const u of UPGRADES) {
      const lv = this.up(u.id), max = u.price.length;
      const b = document.createElement('button');
      b.className = 'up' + (u.kind === 'deco' ? ' deco' : '') + (lv >= max ? ' owned' : '') + (this.shopSel === u.id ? ' sel' : '');
      b.innerHTML = `<img src="${icon(u.icon)}" alt=""><b>${u.name}</b>` +
        (lv >= max ? `<img class="tick" src="${icon('2714')}">` : `<span><img class="ico" src="${icon('1fa99')}"> ${u.price[lv]}</span>`) +
        (max > 1 ? `<span class="lv">${range(0, max).map(i => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</span>` : '');
      b.addEventListener('click', () => { this.shopSel = u.id; this.A.tap(); this.say('up_' + u.id); this.renderShop(); });
      g.appendChild(b);
    }
    const bar = $('buyBar'); bar.innerHTML = '';
    const u = UPGRADES.find(x => x.id === this.shopSel);
    if (u && this.up(u.id) < u.price.length) {
      const price = u.price[this.up(u.id)];
      const b = document.createElement('button');
      b.className = 'buy' + (this.save.coins < price ? ' cant' : '');
      b.innerHTML = `<img class="ico" src="${icon(u.icon)}"> <img class="ico" src="${icon('1fa99')}"> ${price}`;
      b.addEventListener('click', () => this.buy(u));
      bar.appendChild(b);
    }
  }
  buy(u) {
    const price = u.price[this.up(u.id)];
    if (this.save.coins < price) { this.A.wrong(); this.say('need_coins'); return; }
    this.save.coins -= price;
    this.save.up[u.id] = this.up(u.id) + 1;
    this.persist(); this.applyDeco();
    this.A.coin(3); this.A.happy();
    this.say('bought');
    this.renderShop();
  }
  pause(on) {
    if (on && !['walk', 'arrive', 'counter', 'busy', 'dark'].includes(this.state)) return;
    this.paused = on;
    this.clock.paused = on;
    if (on) { this.A.stopVoice(); this.screen('sPause'); } else this.screen(null);
  }

  // ---------- nights ----------
  makeQueue(cfg) {
    const N = cfg.customers;
    const anom = new Set();
    if (cfg.n === 1) anom.add(2);
    else {
      const count = Math.max(1, Math.round(N * cfg.anomaly + (Math.random() - 0.4)));
      shuffle(range(1, N)).slice(0, count).forEach(i => anom.add(i));
    }
    const used = new Set(), usedM = new Set();
    let last = null;
    return range(0, N).map(i => {
      let ch; do ch = pick(CHARACTERS); while (ch === last); last = ch;
      const anomaly = anom.has(i);
      if (anomaly && Math.random() < cfg.mnote) {
        const m = pick(MONSTER_NOTES.filter(x => !usedM.has(x.id))); usedM.add(m.id);
        return { ch, anomaly, monster: true, item: null, bait: ITEMS.find(x => x.id === m.bait) || null, note: m.n, clip: 'n_' + m.id };
      }
      const item = pick(ITEMS.filter(x => !used.has(x.id))); used.add(item.id);
      const k = Math.random() < cfg.hard ? 1 : 0;
      return { ch, anomaly, monster: false, item, note: item.n[k], clip: `n_${item.id}_${k + 1}` };
    });
  }
  // the right picture (or the tempting one for an impossible note), some from the same family, the rest from anywhere
  makeChoices(e, k) {
    const main = e.item || e.bait || pick(ITEMS);
    const same = shuffle(ITEMS.filter(x => x.grp === main.grp && x !== main)).slice(0, Math.min(this.cfg.close, k - 1));
    const rest = shuffle(ITEMS.filter(x => x.grp !== main.grp)).slice(0, k - 1 - same.length);
    return shuffle([main, ...same, ...rest]);
  }

  async startNight(n) {
    this.flow++;
    const tok = this.flow;
    this.n = n;
    this.cfg = nightConfig(n);
    this.clearCustomer();
    this.endDark(true);
    this.setView('front');
    this.screen(null);
    this.pointAt(null);
    this.maxHearts = 3 + this.up('heart');
    this.hearts = this.maxHearts;
    this.coinsNight = 0;
    this.idx = 0;
    this.pendingDark = false;
    this.queue = this.makeQueue(this.cfg);
    // blackouts and spooky moments
    this.darkAt = new Map();
    shuffle(range(1, this.cfg.customers)).slice(0, this.cfg.darks)
      .forEach(i => this.darkAt.set(i, (n >= 4 && Math.random() < 0.6) ? 'during' : 'before'));
    this.scareAt = new Map();
    shuffle(range(1, this.cfg.customers)).filter(i => this.darkAt.get(i) !== 'before').slice(0, this.cfg.scares)
      .forEach(i => this.scareAt.set(i, pick(['shadow', 'flicker', 'knock', 'whisper'])));
    // anomalies that peep out of the aisles: mostly while a customer is talking, sometimes while you read
    this.peepAt = new Map();
    shuffle(n === 1 ? [3] : range(0, this.cfg.customers)).slice(0, this.cfg.peeps)
      .forEach((i, k) => this.peepAt.set(i, k === 0 || Math.random() < 0.75 ? 'talk' : 'read'));
    this.stalkAt = new Set(shuffle(range(1, this.cfg.customers)).slice(0, this.cfg.stalk));
    this.readsLeft = this.cfg.reads ? this.cfg.reads + 2 * this.up('reader') : Infinity;
    this.tutorial = n === 1 && !this.save.tut.n1;
    this.renderHearts();
    $('coins').textContent = this.save.coins;
    $('nightNum').textContent = n;
    this.setClock(0);
    this.ui({ hud: true, card: false, tray: false, cam: false, alarm: false, sw: false });
    this.store.setPower(1);
    this.A.setMusic('shop');
    // preload this night's notes
    this.A.preload(this.queue.map(q => q.clip));
    // intro card
    this.state = 'intro';
    $('introText').textContent = 'Night ' + n;
    $('introIco').src = icon(this.cfg.nightmare ? '1f47b' : '1f319');
    this.screen('nightIntro');
    await this.say(n <= STORY_NIGHTS ? 'night_' + n : 'nightmare', { gap: 0.5 });
    if (tok !== this.flow) return;
    await this.wait(0.6);
    if (tok !== this.flow) return;
    this.screen(null);
    // first-time explanations for new rules
    const t = this.save.tut;
    const tips = [['delay', this.cfg.delay[1] > 0], ['mnote', this.cfg.mnote > 0], ['hurry', this.cfg.patience > 0], ['limit', this.cfg.reads > 0], ['parrot', this.up('parrot')]];
    for (const [id, now] of tips) {
      if (!now || t[id]) continue;
      t[id] = 1; await this.say('t_' + id);
      if (tok !== this.flow) return;
    }
    this.persist();
    if (tok !== this.flow) return;
    this.nextCustomer();
  }

  setClock(i) {
    const h = Math.min(6, Math.floor(i * 6 / this.cfg.customers));
    $('clock').textContent = (h === 0 ? 12 : h) + ' AM';
    this.clockHour = h;
  }
  renderHearts() {
    const el = $('hearts'); el.innerHTML = '';
    for (let i = 0; i < this.maxHearts; i++) {
      const img = document.createElement('img'); img.src = icon('2764'); img.className = 'ico' + (i >= this.hearts ? ' lost' : '');
      el.appendChild(img);
    }
  }

  async nextCustomer() {
    const tok = ++this.flow;
    if (this.cur && this.cur.darkIn > 0) {
      // the planned blackout never came (they were served quickly): move it to the next free gap
      let i = this.idx; while (i < this.queue.length && this.darkAt.has(i)) i++;
      if (i < this.queue.length) this.darkAt.set(i, 'before'); else this.pendingDark = true;
    }
    this.clearCustomer();
    this.setView('front');
    this.ui({ card: false, tray: false, cam: false, alarm: false });
    if (this.idx >= this.queue.length && !this.pendingDark) return this.endNight();
    this.setClock(this.idx);
    this.state = 'walk';
    await this.wait(0.8);
    if (tok !== this.flow) return;
    if (this.darkAt.get(this.idx) === 'before' || this.pendingDark) {
      this.darkAt.delete(this.idx); this.pendingDark = false;
      await this.blackout();
      if (tok !== this.flow) return;
      await this.wait(0.8);
      if (tok !== this.flow) return;
    }
    if (this.idx >= this.queue.length) return this.endNight();
    if (this.scareAt.has(this.idx)) {
      const kind = this.scareAt.get(this.idx); this.scareAt.delete(this.idx);
      await this.ambientScare(kind);
      if (tok !== this.flow) return;
    }
    const e = this.queue[this.idx];
    const c = new Customer(this.w, e.ch, { anomaly: e.anomaly, text: plainNote(e.note) });
    c.onArrive = () => this.arrive();
    c.onStep = () => { if (c.group.position.z > -8) this.A.footstep(); };
    this.cur = { e, c, choices: this.makeChoices(e, this.cfg.choices), wrongs: 0, checked: false, heard: false, parrotUsed: false,
      patience: this.maxPatience(), nosignal: false, bangs: 0, blip: 0,
      watchT: 0, revealIn: 0, glitchT: rnd(1.5, 4), lungeT: 0,
      peep: this.peepAt.get(this.idx), peepIn: 0,
      darkIn: this.darkAt.get(this.idx) === 'during' ? rnd(8, 16) : 0, flickT: 0 };
    if (e.anomaly) this.disguise(this.cur);
    if (this.cur.darkIn) this.darkAt.delete(this.idx);
    this.A.doorbell();
    this.A.setMusic(e.anomaly && this.n > 1 ? 'tense' : 'shop');
  }

  maxPatience() { return this.cfg.patience * (1 + 0.3 * this.up('sweets')); }
  // the monster hides from the camera until it has been watched for a few seconds
  disguise(cur) {
    const [a, b] = this.cfg.delay;
    cur.revealIn = b ? rnd(a, b) : 0;
    cur.watchT = 0;
    cur.c.camAnomalyShown = !b; cur.c.refresh();
  }

  async arrive() {
    const tok = this.flow;
    const cur = this.cur; if (!cur) return;
    const { c, e } = cur;
    this.state = 'arrive';
    c.noteGroup.visible = true; c.noteLift = 0;
    // the camera sometimes loses its signal on harder nights
    if (this.n >= 4 && Math.random() < 0.22) cur.nosignal = true;
    // the customer says hello (tap to skip). This is when things like to peep out behind them
    const hi = c.def.hi, peeping = cur.peep === 'talk';
    const k = peeping ? pick(hi.map((x, i) => [x, i]).filter(([x]) => x[1]))[1] : Math.floor(Math.random() * hi.length);
    $('bubbleText').textContent = hi[k][0];
    $('bubble').classList.remove('hidden');
    if (peeping) this.wait(0.5).then(() => { if (tok === this.flow && this.cur === cur) this.startPeep(); });
    else if (cur.peep) cur.peepIn = rnd(3, 9);
    await Promise.race([Promise.all([this.say(`c_${c.def.id}_${k + 1}`, { gap: 0.3 }), this.wait(peeping ? 3 : 1.6)]), this.until('skip')]);
    $('bubble').classList.add('hidden');
    if (tok !== this.flow) return;
    this.A.stopVoice();
    this.buildCard(); this.buildTray();
    this.state = 'counter';
    this.ui({ card: true, tray: true, cam: true, alarm: true });
    if (e.anomaly && this.up('cat') && Math.random() < 0.75) this.wait(1.2).then(() => { if (tok === this.flow) { this.A.hiss(); this.catPuff = 0.9; } });
    if (this.tutorial) return this.tutorialStep(tok);
    if (this.peep && !this.save.tut.peep) {
      this.save.tut.peep = 1; this.persist();
      this.pointAt(this.peepMark());
      await this.say('t_peep');
    }
  }

  // ---------- things in the aisles ----------
  startPeep() {
    if (this.peep || this.dark || this.view !== 'front') return false;
    const big = this.save.scare !== 'small';
    const spots = spotsFor(this.n, big).filter(s => Peeper.visible(this.w.camera, s));
    if (!spots.length) return false;
    const first = !this.save.tut.peep;
    const def = pick(CHARACTERS.filter(c => !this.cur || c !== this.cur.c.def));
    const p = new Peeper(this.w, def, pick(spots), first ? 14 : rnd(4.5, 7.5));
    if (p.s.fast) { this.A.sting(big); this.shakeT = 0.3; } else { this.A.creak(); this.A.dread(big); }
    p.onShow = () => { if (this.n >= 3 && Math.random() < 0.45) this.A.clip(pick(['whisper_1', 'whisper_2', 'whisper_3']), { bus: 'voice', gain: 0.75 }); };
    p.onEscape = () => {
      if (this.n < 4) { this.A.whoosh(); return; }
      // from night 4 a peeper that is not spotted steals from the till
      const n = Math.min(2, this.save.coins);
      this.A.giggle();
      if (!n) return;
      this.save.coins -= n; this.coinsNight -= n; this.persist();
      $('coins').textContent = this.save.coins;
      this.floater(`-${n} <img class="ico" src="${icon('1fa99')}">`, innerWidth - 190, 60, '#ff8a7a');
    };
    this.peep = p;
    return true;
  }
  peepMark() {
    let m = $('peepMark');
    if (!m) { m = document.createElement('div'); m.id = 'peepMark'; m.style.cssText = 'position:fixed;width:1px;height:1px;pointer-events:none'; document.body.appendChild(m); }
    return m;
  }
  shoo() {
    const p = this.peep;
    if (!p || !p.out) return;
    p.retreat();
    this.A.screech(); this.A.coin(2);
    this.addCoins(2, this.toScreen(p.headPos()));
    if (this.handEl === $('peepMark')) this.pointAt(null);
    this.A.clip(pick(['shoo_1', 'shoo_2']), { bus: 'voice' });
  }
  stalkStep() {
    if (!this.stalker) this.stalker = new Stalker(this.w, pick(CHARACTERS.filter(c => c !== this.cur.c.def)));
    const s = this.stalker, tok = this.flow, big = this.save.scare !== 'small';
    s.closer();
    if (!s.last) { this.A.dread(big); return; }
    // right behind the customer: one look, then the lights flicker and it is gone
    this.A.sting(big); this.shakeT = 0.3;
    this.wait(1.1).then(() => {
      if (tok !== this.flow || this.stalker !== s) return;
      this.flickerT = 0.5; this.A.flickerBuzz(0.5);
      this.wait(0.3).then(() => { if (this.stalker === s) { s.dispose(); this.stalker = null; this.stalkAt.delete(this.idx); } });
    });
  }
  clearSpooks() {
    if (this.peep) { this.peep.dispose(); this.peep = null; }
    if (this.stalker) { this.stalker.dispose(); this.stalker = null; }
  }

  // ---------- night 1 tutorial ----------
  async tutorialStep(tok) {
    const ok = () => tok === this.flow;
    const i = this.idx;
    if (i === 0) {
      await this.say('t_note'); if (!ok()) return;
      const tricky = $('noteText').querySelector('.tricky');
      if (tricky && !this.cur.tappedWord) {
        this.pointAt(tricky, 0, 0.7);
        await this.say('t_word'); if (!ok()) return;
        if (!this.cur.tappedWord) await this.until('word', 7); if (!ok()) return;
        await this.wait(2.5); if (!ok()) return;
      }
      if (!this.cur.heard && !this.cur.sel) {
        this.pointAt($('btnSound'), 0.1, 0.55);
        await this.say('t_read'); if (!ok()) return;
        await this.wait(1); if (!ok()) return;
        if ($('noteText').classList.contains('reading')) await this.until('heard', 12); if (!ok()) return;
      }
      if (!this.cur.sel) {
        this.pointAt($('picks'), 0, 0.3);
        await this.say('t_find'); if (!ok()) return;
        if (!this.cur.sel) await this.until('picked', 12); if (!ok()) return;
      }
      if (this.cur.sel) {
        this.pointAt($('btnGive'), 0.3, 0.45);
        await this.wait(0.9); if (!ok()) return;
        await this.say('t_give');
      }
    } else if (i === 1 || i === 2) {
      this.cur.needCam = true;   // Give asks them to check the camera first
      this.pointAt($('btnCam'), 0.1, 0.5);
      await this.say('t_cam'); if (!ok()) return;
      if (!this.cur.checked) await this.until('cam'); if (!ok()) return;
      this.pointAt(null);
      await this.wait(1.0); if (!ok()) return;
      if (i === 1) {
        await this.say('t_cam_ok'); if (!ok()) return;
        if (this.view === 'cctv') { this.pointAt($('btnCam'), 0.1, 0.5); await this.until('front', 10); if (!ok()) return; }
        this.pointAt(null);
      } else {
        await this.say('t_monster'); if (!ok()) return;
        this.pointAt($('btnAlarm'), -0.2, 0.5);
        await this.say('t_alarm');
      }
    }
  }

  // ---------- the note ----------
  buildCard() {
    const cur = this.cur, N = $('noteText');
    N.innerHTML = ''; N.classList.remove('hint');
    for (const p of parseNote(cur.e.note)) {
      const el = document.createElement('span'); // not <button>: a comma must stay on the same line as its word
      el.textContent = p.t;
      el.className = (p.key ? 'clue ' : '') + (p.def ? 'tricky' : '');
      if (p.def) { el.setAttribute('role', 'button'); el.tabIndex = 0; }
      if (p.def) el.addEventListener('click', () => { this.A.init(); this.showDef(p.def, el); });
      N.appendChild(el);
    }
    // re-trigger the pop-in animation
    const paper = $('card').querySelector('.paper');
    paper.style.animation = 'none'; void paper.offsetWidth; paper.style.animation = '';
    $('btnParrot').classList.toggle('hidden', !this.up('parrot'));
    $('btnParrot').style.opacity = 1;
    $('patience').classList.toggle('hidden', !this.cfg.patience || this.tutorial);
    this.renderReads();
  }
  renderReads() {
    const b = $('readsLeft');
    b.classList.toggle('hidden', this.readsLeft === Infinity);
    b.textContent = this.readsLeft;
    $('btnSound').classList.toggle('spent', this.readsLeft <= 0 && !(this.cur && this.cur.heard));
  }
  showDef(key, el) {
    const cur = this.cur;
    if (!cur || this.state !== 'counter' || this.dark) return;
    cur.tappedWord = true;
    document.querySelectorAll('.tricky.on').forEach(x => x.classList.remove('on'));
    el.classList.add('on');
    $('defBox').textContent = DEFS[key];
    $('defBox').style.top = ($('card').offsetTop + $('card').querySelector('.paper').offsetTop + $('card').querySelector('.paper').offsetHeight + 32) + 'px'; // under the note, never over it
    $('defBox').classList.remove('hidden');
    this.A.say('d_' + key).then(() => el.classList.remove('on'));
    this.emit('word');
  }
  // Reads the note aloud. One read is used up per customer, then they can hear it again for free.
  async readNote(free = false) {
    const cur = this.cur;
    if (!cur || this.state !== 'counter' || this.dark) return;
    if (!free && !cur.heard) {
      if (this.readsLeft <= 0) { this.A.wrong(); const b = $('btnSound'); b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle'); return; }
      this.readsLeft--;
    }
    cur.heard = true;
    this.renderReads();
    $('noteText').classList.add('reading');
    await this.A.say(cur.e.clip);
    $('noteText').classList.remove('reading');
    this.emit('heard');
  }
  hint() { $('noteText').classList.add('hint'); }
  // the parrot lights up the clues, once for each customer
  parrot() {
    const cur = this.cur;
    if (!cur || this.state !== 'counter' || this.dark || !this.up('parrot')) return;
    this.A.squawk();
    if (cur.parrotUsed) return;
    cur.parrotUsed = true;
    $('btnParrot').style.opacity = 0.4;
    this.hint();
  }

  // ---------- picture tray ----------
  buildTray() {
    const cur = this.cur, P = $('picks');
    P.innerHTML = '';
    $('tray').style.setProperty('--n', cur.choices.length);
    cur.sel = null; cur.selEl = null;
    for (const w of cur.choices) {
      const b = document.createElement('button');
      b.className = 'pic'; b.dataset.w = w.id;
      b.innerHTML = `<img src="${icon(w.icon)}" alt=""><span>${w.name}</span>`;
      b.addEventListener('click', () => { this.A.init(); this.selectPic(w, b); });
      P.appendChild(b);
    }
    this.setGive(null);
  }
  // the Give button shows the chosen picture on an open hand
  setGive(w) {
    const b = $('btnGive');
    b.classList.toggle('off', !w);
    b.classList.toggle('pulse', !!w);
    if (w) $('giveItem').src = icon(w.icon);
  }
  selectPic(w, el) {
    const cur = this.cur;
    if (!cur || this.state !== 'counter' || this.dark) return;
    cur.sel = w; cur.selEl = el;
    this.A.pop();
    [...$('picks').children].forEach(b => b.classList.toggle('sel', b === el));
    this.setGive(w);
    this.A.say('i_' + w.id);
    if (this.n === 1) this.pointAt($('btnGive'), 0.3, 0.45);
    else if (this.handEl && (this.handEl === $('picks') || this.handEl.classList.contains('pic'))) this.pointAt(null);
    this.emit('picked');
  }
  giveSelected() {
    const cur = this.cur;
    if (!cur || this.state !== 'counter' || this.dark) return;
    if (!cur.sel) {
      // nothing chosen yet: nudge them towards the pictures
      this.A.pop();
      const P = $('picks'); P.classList.remove('wiggle'); void P.offsetWidth; P.classList.add('wiggle');
      this.pointAt(P, 0, 0.3);
      return;
    }
    this.give(cur.sel, cur.selEl);
  }
  give(w, el) {
    const cur = this.cur;
    if (!cur || this.state !== 'counter' || this.dark) return;
    if (cur.needCam && !cur.checked) {
      // tutorial: look at the camera before serving
      this.A.hmm(1);
      this.pointAt($('btnCam'), 0.1, 0.5);
      this.say('t_cam');
      return;
    }
    this.A.stopVoice();
    this.pointAt(null);
    this.A.beep();
    this.flyItem(w, el);
    if (cur.e.anomaly) return this.scare(cur.e.monster ? 'note' : 'give');
    if (w === cur.e.item) return this.success(w);
    this.wrong(w, el);
  }
  flyItem(w, el) {
    const r = el.getBoundingClientRect();
    const img = document.createElement('img'); img.className = 'flyItem'; img.src = icon(w.icon);
    img.style.left = r.left + 'px'; img.style.top = r.top + 'px';
    document.body.appendChild(img);
    const to = this.toScreen(this.cur.c.group.position.clone().add(new THREE.Vector3(0, this.cur.c.def.h * 0.45, 0.25)));
    requestAnimationFrame(() => requestAnimationFrame(() => {
      img.style.left = (to.x - 45) + 'px'; img.style.top = (to.y - 45) + 'px'; img.style.transform = 'scale(.6) rotate(20deg)'; img.style.opacity = 0;
    }));
    setTimeout(() => img.remove(), 900);
  }

  async success(w) {
    const tok = ++this.flow;
    const cur = this.cur, c = cur.c;
    this.state = 'busy';
    this.ui({ card: false, tray: false, cam: false, alarm: false });
    this.setView('front');
    const rec = this.save.items[w.id] ||= [0, 0]; rec[0]++; if (!cur.wrongs) rec[1]++;
    await this.wait(0.45); if (tok !== this.flow) return;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.24), new THREE.MeshBasicMaterial({ map: iconTexture(w.icon), transparent: true, alphaTest: 0.1 }));
    c.noteGroup.visible = false;
    c.holdItem(m);
    c.bounce = 0.9;
    this.A.happy(); this.A.coin(2);
    this.addCoins(cur.wrongs ? 2 : cur.heard ? 4 : 5, this.toScreen(c.group.position.clone().add(new THREE.Vector3(0, 1.3, 0))));
    await this.say(pick(['good_1', 'good_2', 'good_3', 'good_4']));
    if (tok !== this.flow) return;
    c.leave();
    await this.waitGone(c, tok);
    if (tok !== this.flow) return;
    this.idx++;
    this.nextCustomer();
  }
  async waitGone(c, tok) {
    while (c.state !== 'gone' && tok === this.flow) await this.wait(0.1);
  }
  async wrong(w, el) {
    const tok = this.flow;
    const cur = this.cur, c = cur.c;
    cur.wrongs++;
    el.classList.remove('sel'); el.classList.add('no');
    cur.sel = null; cur.selEl = null; this.setGive(null);
    c.shake = 0.5; this.A.hmm(c.def.voice);
    if (this.n >= 4) cur.patience -= 10;
    this.hint();
    await this.wait(0.4); if (tok !== this.flow) return;
    if (this.n > 2 && cur.wrongs >= 3) return this.giveUp();
    await this.say(cur.wrongs === 1 ? 'wrong_1' : 'wrong_2'); if (tok !== this.flow || cur.sel) return;
    if (cur.wrongs < 2) return;
    if (this.n <= 2) {
      const right = [...$('picks').children].find(b => b.dataset.w === cur.e.item.id);
      if (right) this.pointAt(right, 0.1, 0.5);
    } else {
      // cross out one more wrong picture
      const other = pick([...$('picks').children].filter(b => b.dataset.w !== cur.e.item.id && !b.classList.contains('no')));
      if (other && $('picks').querySelectorAll('.pic:not(.no)').length > 2) other.classList.add('no');
    }
    this.readNote(true);
  }
  // three wrong things: the customer goes home with nothing
  async giveUp() {
    const tok = ++this.flow, c = this.cur.c;
    this.state = 'busy';
    this.ui({ card: false, tray: false, cam: false, alarm: false });
    c.wobble = 0.8; this.A.aww(); c.noteGroup.visible = false;
    await this.wait(0.5); if (tok !== this.flow) return;
    c.leave();
    await this.say('wrong_3'); if (tok !== this.flow) return;
    await this.waitGone(c, tok); if (tok !== this.flow) return;
    this.idx++;
    this.nextCustomer();
  }

  // ---------- CCTV ----------
  setView(v) {
    this.view = v;
    $('btnCam').querySelector('img').src = icon(v === 'cctv' ? '2b05' : '1f4fa');
    $('btnCam').querySelector('.cap').textContent = v === 'cctv' ? 'Back' : 'Camera';
  }
  toggleCam() {
    const cur = this.cur;
    if (!cur || this.state !== 'counter' || this.dark) return;
    this.A.click();
    if (this.view === 'cctv') {
      this.setView('front');
      this.ui({ card: true, tray: true });
      if (this.handEl === $('btnCam') || this.handEl === this.centreMark()) this.pointAt(null);
      this.emit('front');
      if (this.stalkAt.has(this.idx)) this.stalkStep();
      return;
    }
    this.setView('cctv');
    this.ui({ card: false, tray: false });
    cur.checked = true;
    this.A.stopVoice();
    this.A.staticBurst(0.25, 0.08);
    if (cur.nosignal) {
      this.pointAt(this.centreMark(), 0, 0);
      if (!this.save.tut.static) { this.save.tut.static = 1; this.persist(); this.wait(0.5).then(() => this.say('t_static')); }
    }
    this.emit('cam');
  }
  bangMonitor() {
    const cur = this.cur;
    if (!cur || !cur.nosignal || this.view !== 'cctv') return false;
    cur.bangs++;
    this.A.bang();
    this.shakeT = 0.25;
    if (cur.bangs >= 2) { cur.nosignal = false; this.A.staticBurst(0.3, 0.1); this.pointAt(null); }
    return true;
  }

  centreMark() {
    let m = document.getElementById('centreMark');
    if (!m) { m = document.createElement('div'); m.id = 'centreMark'; m.style.cssText = 'position:fixed;left:50%;top:48%;width:1px;height:1px;pointer-events:none'; document.body.appendChild(m); }
    return m;
  }

  // ---------- alarm ----------
  async alarm() {
    const cur = this.cur;
    if (!cur || this.state !== 'counter' || this.dark) return;
    const tok = ++this.flow;
    const c = cur.c;
    this.state = 'busy';
    this.pointAt(null);
    this.A.stopVoice();
    this.A.siren();
    this.store.beaconT = 1.8;
    this.alarmPress = 0.3;
    this.ui({ card: false, tray: false, cam: false, alarm: false });
    this.setView('front');
    await this.wait(0.5); if (tok !== this.flow) return;
    if (cur.e.anomaly) {
      c.reveal(); c.noteGroup.visible = false;
      this.A.growl(false); this.A.screech();
      c.wobble = 0.8;
      await this.wait(0.9); if (tok !== this.flow) return;
      c.leave(true);
      this.addCoins(5, this.toScreen(c.group.position.clone().add(new THREE.Vector3(0, 1.3, 0))));
      this.A.coin(3);
      await this.say(cur.e.monster ? 'caught_note' : pick(['caught_1', 'caught_2'])); if (tok !== this.flow) return;
    } else {
      c.wobble = 0.8; this.A.aww(); c.noteGroup.visible = false;
      await this.wait(0.6); if (tok !== this.flow) return;
      c.leave();
      await this.say('wrong_alarm'); if (tok !== this.flow) return;
    }
    await this.waitGone(c, tok); if (tok !== this.flow) return;
    this.A.setMusic('shop');
    this.idx++;
    this.nextCustomer();
  }

  async timeout() {
    const cur = this.cur;
    if (cur.e.anomaly) return this.scare('wait');
    const tok = ++this.flow;
    this.state = 'busy';
    this.ui({ card: false, tray: false, cam: false, alarm: false });
    this.setView('front');
    cur.c.wobble = 0.8; this.A.aww(); cur.c.noteGroup.visible = false;
    await this.wait(0.5); if (tok !== this.flow) return;
    cur.c.leave();
    await this.say('bye_wait'); if (tok !== this.flow) return;
    await this.waitGone(cur.c, tok); if (tok !== this.flow) return;
    this.idx++;
    this.nextCustomer();
  }

  // ---------- jump scare ----------
  async scare(kind, def) {
    const tok = ++this.flow;
    this.state = 'scare';
    this.pointAt(null);
    this.A.stopVoice();
    this.ui({ card: false, tray: false, cam: false, alarm: false, sw: false });
    this.setView('front');
    this.clearSpooks();
    const big = this.save.scare !== 'small';
    const c = this.cur && this.cur.c;
    def = def || (c ? c.def : pick(CHARACTERS));
    // reveal at the counter with flickering lights
    if (c && kind !== 'dark') { c.reveal(); c.noteGroup.visible = false; }
    this.A.flickerBuzz(0.7);
    this.flickerT = 0.7;
    this.A.growl(big);
    await this.wait(0.75); if (tok !== this.flow) return;
    // lunge
    const S = $('scare');
    $('scareImg').src = `assets/chars/${def.id}_x_front.webp`;
    S.classList.remove('hidden', 'go'); S.classList.toggle('small', !big);
    void S.offsetWidth; S.classList.add('go');
    if (big) { this.A.scream(); document.body.classList.add('shake'); }
    else this.A.growl(false);
    await this.wait(big ? 0.9 : 1.55); if (tok !== this.flow) return;
    this.A.chomp();
    document.body.classList.remove('shake');
    await this.wait(0.6); if (tok !== this.flow) return;
    if (c && kind !== 'dark') { c.dispose(); if (this.cur && this.cur.c === c) this.cur = null; }
    // lose a heart
    this.hearts = Math.max(0, this.hearts - 1);
    this.renderHearts();
    const hearts = $('hearts').children;
    if (hearts[this.hearts]) hearts[this.hearts].classList.add('pop');
    const bh = document.createElement('img'); bh.id = 'brokenHeart'; bh.src = icon('1f494'); document.body.appendChild(bh);
    await this.say({ give: 'eaten', note: 'eaten_note', wait: 'eaten_wait', dark: 'eaten_dark' }[kind] || 'eaten');
    bh.remove();
    if (tok !== this.flow) return;
    S.classList.add('hidden'); S.classList.remove('go');
    if (kind === 'dark') this.endDark();
    this.store.setPower(1);
    this.A.setMusic('shop');
    if (this.hearts <= 0) return this.gameOver();
    if (kind !== 'dark') { this.idx++; this.nextCustomer(); return; }
    // eaten in the dark: carry on with whoever is at the counter, or bring in the next customer
    if (this.cur && this.cur.c.state === 'idle') {
      this.state = 'counter';
      this.ui({ card: true, tray: true, cam: true, alarm: true });
    } else if (this.cur) {
      this.state = 'walk';
    } else this.nextCustomer();
  }

  // ---------- blackouts ----------
  async blackout() {
    const tok = this.flow;
    const cur = this.cur;
    const atCounter = this.state === 'counter';
    this.state = 'dark';   // nothing can be served once the lights start to flicker
    this.A.stopVoice();
    this.pointAt(null);
    this.setView('front');
    this.ui({ card: false, tray: false, cam: false, alarm: false });
    this.A.flickerBuzz(1.4);
    this.flickerT = 1.4;
    await this.wait(1.4); if (tok !== this.flow) return;
    this.clearSpooks();
    this.A.powerDown();
    this.A.setMusic('dark');
    this.store.setPower(0);
    document.body.classList.add('dark');
    const need = this.up('lamp') ? 1 : 3;
    const time = Math.max(9, 16 - this.n);
    this.dark = { tok, taps: 0, need, eyeZ: -11.5, speed: 11 / time, done: false, lit: 0 };
    const eyes = this.store.eyes;
    eyes.visible = true; eyes.position.set((Math.random() < 0.5 ? -1 : 1) * (0.7 + Math.random() * 0.45), 1.2, -11.5);
    $('btnSwitch').querySelector('.taps').innerHTML = need > 1 ? range(0, need).map(() => '<i></i>').join('') : '';
    this.ui({ sw: true });
    $('btnSwitch').classList.add('pulse');
    const first = !this.save.tut.dark;
    if (first) { this.save.tut.dark = 1; this.persist(); this.pointAt($('btnSwitch'), 0.1, 0.55); }
    await this.say('t_dark');
    if (this.up('torch') && !this.save.tut.torch && this.dark && !this.dark.done) { this.save.tut.torch = 1; this.persist(); await this.say('t_torch'); }
    // wait until fixed (or eaten)
    while (this.dark && !this.dark.done && tok === this.flow) await this.wait(0.1);
    if (tok !== this.flow) return;
    // lights back on
    this.pointAt(null);
    this.ui({ sw: false });
    this.A.powerUp();
    this.endDark();
    this.A.setMusic('shop');
    if (atCounter && cur && this.cur === cur) {
      this.state = 'counter';
      if (!cur.e.anomaly && Math.random() < this.cfg.swap) {
        // something swapped places in the dark
        cur.e.anomaly = true; cur.c.anomaly = true; this.disguise(cur);
      }
      if (!cur.c.camAnomalyShown || !cur.e.anomaly) cur.watchT = 0; // they have to be watched all over again
      this.ui({ card: true, tray: true, cam: true, alarm: true });
      if (this.cfg.swap > 0) await this.say('t_swap');
      else await this.say('dark_fixed');
    } else {
      this.state = 'walk';
      await this.say('dark_fixed');
    }
  }
  flipSwitch() {
    const d = this.dark;
    if (!d || d.done) return;
    d.taps++;
    this.A.switchClick();
    this.flickerT = 0.12;
    const dots = $('btnSwitch').querySelectorAll('.taps i');
    dots.forEach((el, i) => el.classList.toggle('on', i < d.taps));
    $('btnSwitch').classList.remove('wiggle'); void $('btnSwitch').offsetWidth; $('btnSwitch').classList.add('wiggle');
    if (d.taps >= d.need) { d.done = true; this.A.stopVoice(); }
  }
  endDark(silent) {
    this.dark = null;
    this.store.eyes.visible = false;
    document.body.classList.remove('dark');
    $('btnSwitch').classList.remove('pulse');
    this.ui({ sw: false });
    if (!silent) this.store.setPower(1);
  }

  async ambientScare(kind) {
    const tok = this.flow;
    if (kind === 'flicker') { this.A.flickerBuzz(1.1); this.flickerT = 1.1; await this.wait(1.4); return; }
    if (kind === 'whisper') { this.A.dread(this.save.scare !== 'small'); await this.wait(0.6); await this.A.clip(pick(['whisper_1', 'whisper_2', 'whisper_3']), { bus: 'voice' }); await this.wait(1.6); return; }
    if (kind === 'knock') { this.A.knock(); await this.wait(1.4); return; }
    // shadow: a monster runs across the back of the shop
    const def = pick(CHARACTERS);
    const c = new Customer(this.w, def, { anomaly: true });
    c.reveal();
    c.group.position.set(-3.4, 0, -12.6); c.path = [new THREE.Vector3(3.4, 0, -12.6)]; c.speed = 7.5; c.state = 'out';
    c.tint = 0.25;
    this.shadow = c;
    this.A.whoosh();
    while (c.state !== 'gone' && tok === this.flow) await this.wait(0.1);
    c.dispose(); this.shadow = null;
    await this.wait(0.5);
  }

  // ---------- end of night ----------
  async endNight() {
    const tok = ++this.flow;
    this.state = 'end';
    this.ui({ hud: false, card: false, tray: false, cam: false, alarm: false });
    $('clock').textContent = '6 AM';
    const lost = this.maxHearts - this.hearts;
    const stars = lost === 0 ? 3 : lost === 1 ? 2 : 1;
    const bonus = 3 + this.hearts * 2;
    this.addCoins(bonus);
    this.save.stars[this.n] = Math.max(this.save.stars[this.n] || 0, stars);
    this.save.unlocked = Math.max(this.save.unlocked, this.n + 1);
    if (this.n === 1) this.save.tut.n1 = 1;
    this.persist();
    $('endText').textContent = '6 AM';
    $('endCoins').textContent = this.coinsNight;
    const row = $('endStars'); row.innerHTML = '';
    for (let i = 0; i < 3; i++) { const s = document.createElement('img'); s.src = icon('2b50'); s.className = 'off'; row.appendChild(s); }
    this.screen('sEnd');
    this.A.setMusic('shop');
    this.A.happy();
    for (let i = 0; i < stars; i++) {
      await this.wait(0.35); if (tok !== this.flow) return;
      row.children[i].className = 'pop'; this.A.coin(1);
    }
    this.say('night_done');
  }
  gameOver() {
    this.flow++;
    this.state = 'over';
    this.clearCustomer();
    this.ui({ hud: false, card: false, tray: false, cam: false, alarm: false, sw: false });
    this.persist();
    this.screen('sOver');
    this.say('game_over');
  }

  clearCustomer() {
    if (this.cur) { this.cur.c.dispose(); this.cur = null; }
    if (this.demo) { this.demo.c.dispose(); this.demo = null; }
    if (this.shadow) { this.shadow.dispose(); this.shadow = null; }
    this.clearSpooks();
    $('bubble').classList.add('hidden');
    $('scare').classList.add('hidden');
    document.body.classList.remove('shake');
  }

  // ---------- 3D clicks ----------
  click3d(id) {
    this.A.init();
    if (id === 'monitor') { if (this.view === 'cctv' && this.bangMonitor()) return; this.toggleCam(); }
    else if (id === 'alarm') this.alarm();
    else if (id === 'parrot') this.parrot();
    else if (id === 'cat') { this.A.meow(); }
    else if (id === 'note') { if (this.state === 'arrive') this.emit('skip'); else this.readNote(); }
    else if (id === 'peep') this.shoo();
    else if (id === 'screen' && this.view === 'cctv') { if (!this.bangMonitor()) this.toggleCam(); }
  }

  // ---------- what the CCTV shows ----------
  updateCam(cur, c, dt) {
    if (cur.blip > 0) cur.blip -= dt;
    if (this.view !== 'cctv' || cur.nosignal) return;
    const A = this.A, rate = 1 + 0.25 * this.up('camera');
    cur.watchT += dt * rate;
    // harmless glitches happen to everybody, so a glitch on its own proves nothing
    cur.glitchT -= dt;
    if (cur.glitchT <= 0) { cur.glitchT = rnd(2, 5); this.camGlitch = 0.18; A.staticBurst(0.12, 0.04); }
    if (!cur.e.anomaly) return;
    if (cur.revealIn > 0) {
      cur.revealIn -= dt * rate;
      if (cur.revealIn > 0) return;
      // the disguise drops
      c.camAnomalyShown = true; c.refresh();
      this.camGlitch = 0.4;
      A.staticBurst(0.35, 0.12); A.sting(this.save.scare !== 'small');
      cur.flickT = 2.5;
      if (this.save.scare !== 'small' && Math.random() < this.cfg.lunge) cur.lungeT = 1.5;
      return;
    }
    if (cur.lungeT > 0) {
      const before = cur.lungeT;
      cur.lungeT -= dt;
      if (cur.lungeT < 0.45) {
        // it jumps at the camera, then the picture cuts out for a moment
        if (before >= 0.45) { A.screech(); A.growl(true); this.shakeT = 0.45; }
        const cam = this.store.cctvCam, k = Math.min(1, (0.45 - cur.lungeT) / 0.22);
        const to = new THREE.Vector3(); cam.getWorldDirection(to);
        to.multiplyScalar(0.75).add(cam.position); to.y -= c.def.h * 0.78;
        c.camOff.copy(to.sub(c.group.position)).multiplyScalar(k * k);
      }
      if (cur.lungeT <= 0) { c.camOff.set(0, 0, 0); cur.blip = 0.7; A.staticBurst(0.7, 0.16); }
      return;
    }
    // hard nights: the disguise keeps slipping back on
    if (this.cfg.hide) {
      cur.flickT -= dt;
      if (cur.flickT <= 0) {
        c.camAnomalyShown = !c.camAnomalyShown;
        cur.flickT = c.camAnomalyShown ? rnd(1.2, 2.4) / this.cfg.hide : rnd(0.4, 1.1) * this.cfg.hide;
        c.refresh();
      }
    }
  }

  // ---------- per frame ----------
  update(dt, t) {
    const S = this.store, cur = this.cur;
    // flicker effects
    if (this.flickerT > 0) {
      this.flickerT -= dt;
      if (!this.dark) S.setPower(this.flickerT > 0 ? (Math.random() < 0.5 ? 0.08 : 1) : 1);
      else S.setPower(this.flickerT > 0 ? (Math.random() < 0.5 ? 0.35 : 0) : 0);
    }
    if (this.alarmPress > 0) { this.alarmPress -= dt; S.alarmDome.scale.y = this.alarmPress > 0 ? 0.4 : 1; }
    if (this.catPuff > 0) { this.catPuff -= dt; S.deco.cat.scale.setScalar(1 + Math.sin(this.catPuff * 30) * 0.12); } else S.deco.cat.scale.setScalar(1);
    // CCTV feed
    let noise = Math.max(0.05, (this.cfg ? this.cfg.noise : 0.15) - 0.13 * this.up('camera'));
    if (this.view === 'cctv') noise *= 0.85;
    S.cctvU.noise.value = noise;
    S.cctvU.nosignal.value = cur && this.state === 'counter' && (cur.nosignal || cur.blip > 0) ? 1 : 0;
    if (this.camGlitch > 0) { this.camGlitch -= dt; S.cctvU.glitch.value = 1; } else S.cctvU.glitch.value = this.dark ? 0.3 : 0;
    // demo customer on the title screen
    if (this.demo) {
      const d = this.demo; d.c.update(dt, t, this.w.camera, S.cctvCam);
    }
    if (this.shadow) this.shadow.update(dt, t, this.w.camera, S.cctvCam);
    const gloom = S.power < 0.5 ? 0.05 : 0.8;
    if (this.peep) {
      const p = this.peep;
      p.c.tint = gloom;
      p.update(dt, t, this.w.camera, S.cctvCam, this.view === 'front');
      const at = this.toScreen(p.headPos()), m = this.handEl && $('peepMark');
      if (m) { m.style.left = at.x + 'px'; m.style.top = at.y + 'px'; }
      if (p.gone) { this.peep = null; if (m && this.handEl === m) this.pointAt(null); }
    }
    if (this.stalker) { this.stalker.c.tint = gloom; this.stalker.update(dt, t, this.w.camera, S.cctvCam); }
    if (cur) {
      const c = cur.c;
      // linear colour: 0.012 shows as roughly 12% brightness on screen
      c.tint = this.dark ? (this.w.torchOn(c) ? 0.6 : 0.012) : S.power < 0.5 ? 0.05 : 1;
      c.update(dt, t, this.w.camera, S.cctvCam);
      if (this.state === 'counter' && !this.dark) {
        if (cur.peepIn > 0 && this.view === 'front') { cur.peepIn -= dt; if (cur.peepIn <= 0 && !this.startPeep()) cur.peepIn = 1; }
        this.updateCam(cur, c, dt);
        // patience
        if (this.cfg.patience && !this.tutorial) {
          cur.patience -= dt;
          $('patience').firstElementChild.style.transform = `scaleX(${Math.max(0, cur.patience / this.maxPatience())})`;
          if (cur.patience <= 0) { this.timeout(); }
        }
        // a blackout while they wait
        if (cur.darkIn > 0) {
          cur.darkIn -= dt;
          if (cur.darkIn <= 0 && this.view === 'front') { cur.darkIn = 0; this.blackout(); }
          else if (cur.darkIn <= 0) cur.darkIn = 0.5;
        }
      }
    }
    // eyes creeping up the aisle
    const d = this.dark;
    if (d && !d.done && this.state !== 'scare') {
      const eyes = S.eyes;
      const lit = this.w.torchOnPoint(eyes.position);
      d.eyeZ += (lit ? -d.speed * 1.6 : d.speed) * dt;
      d.eyeZ = Math.max(-12.5, d.eyeZ);
      eyes.position.z = d.eyeZ;
      eyes.position.y = 1.2 + Math.sin(t * 3) * 0.04;
      eyes.children.forEach(e => { e.lookAt(this.w.camera.position); e.scale.setScalar(lit ? 0.7 : 1 + Math.sin(t * 8) * 0.06); });
      if (Math.random() < dt * 0.9) this.A.heartbeat();
      if (d.eyeZ > -0.2) { d.done = true; this.store.eyes.visible = false; this.scare('dark', pick(CHARACTERS)); }
    }
    // CCTV overlay clock text once a second
    const watch = cur && this.state === 'counter' && this.cfg.delay[1] ? Math.min(WATCH_SECONDS, Math.floor(cur.watchT)) : -1;
    if (Math.floor(t) !== this._ovSec || watch !== this._ovWatch) {
      this._ovSec = Math.floor(t); this._ovWatch = watch;
      const h = this.clockHour || 0, m = Math.floor((t * 3) % 60);
      S.drawOverlay(`${String(h === 0 ? 12 : h).padStart(2, '0')}:${String(m).padStart(2, '0')} AM`, this._ovSec % 2 === 0, cur && cur.nosignal && this.state === 'counter', watch >= 0 ? [watch, WATCH_SECONDS] : null);
    }
    if (this.handEl) this.placeHand();
    if (this.shakeT > 0) this.shakeT -= dt;
    // debug panel
    if (this.w.debug) {
      $('debug').textContent = `night ${this.n} idx ${this.idx} state ${this.state} view ${this.view}\n` +
        (cur ? `${cur.c.def.id} ${cur.e.item ? cur.e.item.id : 'IMPOSSIBLE NOTE'} anomaly=${cur.e.anomaly} revealIn=${cur.revealIn.toFixed(1)} peep=${cur.peep || '-'} c.state=${cur.c.state}` : '') +
        (this.dark ? `\ndark taps ${this.dark.taps}/${this.dark.need} eyes ${this.dark.eyeZ.toFixed(1)}` : '');
    }
  }
}
