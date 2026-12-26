{
const KEY = 'shiri-hormone-yoga-v1';
const PREVIEW = !!window.PREVIEW;
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- 紀錄（只存在這支手機） ---------- */
const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
const arr = v => Array.isArray(v) ? v : [];
const strs = v => arr(v).filter(x => typeof x === 'string');
const feel = v => ({ body: strs(obj(v).body), mood: strs(obj(v).mood) });
const session = v => { v = obj(v); return { moves: strs(v.moves), before: feel(v.before), after: feel(v.after), note: typeof v.note === 'string' ? v.note : '' }; };
function clean(raw) {
  raw = obj(raw);
  const answers = {}, lit = {};
  for (const w of WEEKS) {
    const a = obj(raw.answers)[w.n]; if (typeof a === 'string') answers[w.n] = a;
    const l = obj(raw.lit)[w.n]; if (Number.isFinite(l)) lit[w.n] = l;
  }
  const d = obj(raw.draft);
  return {
    answers, lit, letter: typeof raw.letter === 'string' ? raw.letter : '',
    custom: strs(raw.custom), draft: { ...session(d), id: Number.isFinite(d.id) ? d.id : null },
    logs: arr(raw.logs).filter(l => l && Number.isFinite(l.id)).map(l => ({ ...session(l), id: l.id, week: Number(l.week) || 0 })),
    sits: arr(raw.sits).filter(s => s && Number.isFinite(s.id) && s.min > 0).map(s => ({ id: s.id, min: Number(s.min) })),
    min: raw.min > 0 ? Number(raw.min) : 5,
  };
}
function load() { try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return clean(null); } }
let S = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); return true; }
  catch (e) { toast('這個瀏覽器無法保存紀錄，請改用 Safari 或 Chrome 開啟'); return false; }
}
let toastT;
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2800); }

/* ---------- 日期與週次 ---------- */
const day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const md = d => `${d.getMonth() + 1}/${d.getDate()}`;
const isOpen = w => PREVIEW || Date.now() >= day(w.date);
const nowWeek = () => Math.max(1, ...WEEKS.filter(w => Date.now() >= day(w.date)).map(w => w.n));
const inBreak = () => { const b = day(BREAK.date), next = WEEKS.find(w => day(w.date) > b); return Date.now() >= b && Date.now() < day(next.date); };
const W = n => WEEKS[n - 1];

// 靜心這一組隨週次更換；修改舊紀錄時，顯示當時那一週的內容
function moveGroups() {
  const old = S.logs.find(l => l.id === S.draft.id), w = W(old?.week || (PREVIEW ? sel : nowWeek())) || W(1);
  const own = isOpen(w) && w.calm.length;
  return [...MOVES, { title: own ? `第 ${w.n} 週的靜心` : '靜心', items: own ? w.calm : CALM }];
}

let tab = 'week', sel = nowWeek();

/* ---------- 花：每週一種 ---------- */
const KINDS = [
  { p: 5, w: 15, h: 34, c: ['#f7c4b4', '#e58f86'] }, { p: 8, w: 9, h: 36, c: ['#fbdcd6', '#e6a0a6'] },
  { p: 6, w: 13, h: 37, c: ['#fbd3b0', '#e99f74'] }, { p: 12, w: 7, h: 37, c: ['#fbe0a9', '#e5ab56'] },
  { p: 5, w: 18, h: 32, c: ['#eccbe0', '#bd84ac'] }, { p: 7, w: 12, h: 35, c: ['#fff0ec', '#eab5ad'] },
  { p: 10, w: 10, h: 38, c: ['#f4aeb4', '#c65f73'] }, { p: 14, w: 9, h: 40, c: ['#fbcdbf', '#c9586b'] },
];
let gid = 0;
// open 0–1：花瓣打開的程度；on=false 只畫淡淡的花苞線稿
function flower(n, on, open = 1) {
  const k = KINDS[n - 1], id = 'g' + (++gid), s = .3 + .7 * open;
  const petal = (h, w) => `M0 0C${-w * 1.3} ${-h * .4} ${-w} ${-h} 0 ${-h}C${w} ${-h} ${w * 1.3} ${-h * .4} 0 0Z`;
  const ring = (h, w, off, extra) => Array.from({ length: k.p }, (_, i) =>
    `<path d="${petal(h, w)}" transform="rotate(${(360 / k.p) * i + off})" ${extra}/>`).join('');
  if (!on) return `<g fill="#fffaf8" stroke="#d8b7a6" stroke-width="1.6">${ring(k.h * .72, k.w * .72, 0, '')}<circle r="5"/></g>`;
  return `<defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" r="${k.h}"><stop offset=".1" stop-color="${k.c[1]}"/><stop offset="1" stop-color="${k.c[0]}"/></radialGradient></defs>
    <g transform="scale(${s})"><g fill="url(#${id})" stroke="${k.c[1]}" stroke-opacity=".45" stroke-width=".7">${ring(k.h, k.w, 0, '')}${ring(k.h * .66, k.w * .75, 180 / k.p, '')}</g>
    <circle r="6" fill="#e3a94f"/>${Array.from({ length: 7 }, (_, i) => `<circle r="1.7" cx="0" cy="-6.5" fill="#f8dc8e" transform="rotate(${i * 51.4})"/>`).join('')}</g>`;
}

/* ---------- 各頁 ---------- */
const check = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const inLine = /\bLine\//i.test(navigator.userAgent);
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const weekStrip = () => `<div class="weeks pad" role="group" aria-label="選擇週次">${WEEKS.map(w =>
  `<button type="button" data-sel="${w.n}" aria-current="${w.n === sel}" aria-label="第 ${w.n} 週 ${w.theme}${S.lit[w.n] ? '，已點亮' : ''}"><svg viewBox="-42 -42 84 84" aria-hidden="true">${flower(w.n, !!S.lit[w.n])}</svg><b>${w.n}</b></button>`).join('')}</div>`;

function openNote() {
  if (PREVIEW || standalone) return '';
  if (inLine) { const u = new URL(location.href); u.hash = ''; u.searchParams.set('openExternalBrowser', '1');
    return `<div class="note pad small">妳正在 LINE 裡開啟。為了讓紀錄好好留著，請先<a href="${esc(u.href)}">改用手機瀏覽器開啟</a>，再加到主畫面。</div>`; }
  return `<div class="note small">開始記錄之前，請先把這一頁加到手機主畫面，之後都從主畫面打開，紀錄才會留在同一個地方。<br><button type="button" class="link" data-go="garden" data-open="install">看看怎麼加</button></div>`;
}

const pages = {
  week() {
    const w = W(sel), open = isOpen(w), d = day(w.date), lit = S.lit[w.n];
    return `<header class="hero pad"><div class="brand">蒔日大地女人　荷爾蒙瑜伽</div>
      <div><p>第 ${w.n} 週　${md(d)}（三）</p><h1>${w.theme}</h1><p class="sub">${w.sub}</p></div></header>
      ${weekStrip()}<div class="pad">${openNote()}
      ${inBreak() ? `<section><h2>${BREAK.title}</h2><p>${BREAK.text}</p><div class="sutra"><q>${BREAK.sutra}</q><cite>${BREAK.ref}</cite></div></section>` : ''}
      ${open ? `<article class="sutra"><q>${w.sutra}</q><cite>${w.ref}<br><i lang="sa-Latn">${w.sans}</i></cite></article>
      <section><h2>這週，寫給自己</h2><p>${w.ask}</p>
      <div class="btns"><button type="button" class="btn" data-go="practice">記錄今天的練習</button><button type="button" class="btn line" data-go="write">${S.answers[w.n] ? '繼續書寫' : '開始書寫'}</button></div></section>
      <section><h2>${lit ? '這一週的花，已經為妳盛開' : '走完這一週了嗎？'}</h2>
      <p class="soft">${lit ? `${md(new Date(lit))} 點亮` : '不必完美，陪了自己就算數。'}</p>
      <div class="btns">${lit ? `<button type="button" class="btn line" data-go="garden">看看我的花園</button><button type="button" class="link" data-unlit="${w.n}">取消點亮</button>` : `<button type="button" class="btn line" data-lit="${w.n}">點亮第 ${w.n} 朵花</button>`}</div></section>`
      : `<div class="sutra"><q>這張智慧卡，會在 ${md(d)} 為妳打開。</q></div><section><p class="soft">在那之前，隨時都可以靜靜坐一會兒。</p><div class="btns"><button type="button" class="btn line" data-go="sit">去靜坐</button></div></section>`}
      </div>`;
  },

  practice() {
    const d = S.draft, groups = moveGroups(), known = groups.flatMap(g => g.items.map(i => i[0]));
    const own = [...new Set([...S.custom, ...d.moves])].filter(m => !known.includes(m));
    const item = ([m, tip]) => `<li><button type="button" class="m" data-move="${esc(m)}" aria-pressed="${d.moves.includes(m)}"><span class="tick">${check}</span><span>${esc(m)}${tip ? `<small>${esc(tip)}</small>` : ''}</span></button>${S.custom.includes(m) ? `<button type="button" class="x" data-rm="${esc(m)}" aria-label="移除 ${esc(m)}">移除</button>` : ''}</li>`;
    const group = (g, i) => `<div class="ghead"><h3>${g.title}</h3>${g.items.length && i >= 0 ? `<button type="button" class="link" data-group="${i}" aria-label="${g.title}全部勾選">${g.items.every(x => d.moves.includes(x[0])) ? '全部取消' : '全部勾選'}</button>` : ''}</div><ul class="moves">${g.items.map(item).join('')}</ul>`;
    const feelings = (when, title) => `<section><h2>${title}</h2>
      <p class="lab" id="l-${when}-b">身體</p><div class="chips" role="group" aria-labelledby="l-${when}-b">${BODY.map(x => chip(when, 'body', x)).join('')}</div>
      <p class="lab" id="l-${when}-m">心情</p><div class="chips" role="group" aria-labelledby="l-${when}-m">${MOOD.map(x => chip(when, 'mood', x)).join('')}</div></section>`;
    const chip = (when, k, x) => `<button type="button" data-feel="${when}.${k}" data-v="${x}" aria-pressed="${d[when][k].includes(x)}">${x}</button>`;
    return `<div class="pad top"><header class="head"><h1>${d.id ? '修改這次練習' : '今天的練習'}</h1><p>${d.id ? stamp(d.id) : '點一點，寫一句，就很好。'}</p></header>
      ${feelings('before', '練習前，我感覺')}
      <section><h2>今天練習了</h2>${groups.map(group).join('')}${own.length ? group({ title: '我加入的動作', items: own.map(m => [m]) }, -1) : ''}
      <form class="add" id="addform"><input type="text" id="addmove" maxlength="30" aria-label="加入動作名稱" placeholder="加入我練習的動作" enterkeyhint="done"><button>加入</button></form></section>
      ${feelings('after', '練習後，我感覺')}
      <section><h2><label for="note">練習心得</label></h2><textarea id="note" placeholder="今天，身體想對我說的話">${esc(d.note)}</textarea></section>
      <div class="btns"><button type="button" class="btn" data-savelog>${d.id ? '存好修改' : '收進我的紀錄'}</button>${d.id ? '<button type="button" class="link" data-cancel>不改了</button>' : ''}</div>
      <p class="small soft" style="margin-top:18px">若感到不適，請停下來休息。練習上的問題，歡迎在課程群組留言，宥妤會在上課時回覆。</p></div>`;
  },

  write() {
    const w = W(sel), open = isOpen(w);
    return `<div class="pad top"><header class="head"><h1>書寫空間</h1><p>寫給自己看的，怎麼寫都可以。</p></header></div>
      <div style="height:52px"></div>${weekStrip()}
      <div class="pad"><section><p class="soft small">第 ${w.n} 週　${w.theme}</p>
      ${open ? `<h2 style="font-size:23px"><label for="answer">${w.ask}</label></h2><textarea id="answer" style="min-height:220px" placeholder="慢慢寫，不急">${esc(S.answers[w.n])}</textarea><p class="saved small soft" id="saved"></p>`
      : `<h2>這一週的提問，會在 ${md(day(w.date))} 打開。</h2>`}</section>
      <section class="letter"><h2><label for="letter">寫給自己的信</label></h2><p>在第一週寫下。最後一堂課的線上女人圈，我們會一起重讀。</p>
      <textarea id="letter" placeholder="親愛的自己：">${esc(S.letter)}</textarea><p class="saved small soft" id="saved2"></p></section></div>`;
  },

  sit() {
    return `<div class="pad top sit"><header class="head"><h1>靜靜坐一會兒</h1><p id="sitsub">選一段時間，陪自己坐下來。</p></header>
      <svg class="bloom" viewBox="-46 -46 92 92" aria-hidden="true" id="bloom"></svg>
      <div class="time" id="time" role="timer"></div>
      <div id="sitctl"></div>
      <p class="small soft" style="margin-top:22px">開始與結束時會有輕輕的鐘聲，請打開手機音量，並讓畫面停留在這一頁。</p></div>`;
  },

  garden() {
    const n = Object.keys(S.lit).length, mins = S.sits.reduce((a, s) => a + s.min, 0);
    const all = [...S.logs.map(l => ({ ...l, t: 'log' })), ...S.sits.map(s => ({ ...s, t: 'sit' }))].sort((a, b) => b.id - a.id);
    return `<div class="pad top"><header class="head"><h1>我的練習護照</h1><p>${n === 8 ? '八朵花都開了。謝謝妳，一路陪著自己。' : n ? `已經開了 ${n} 朵花，慢慢來。` : '每完成一週，就點亮一朵花。'}</p></header></div>
      <div class="garden">${garden()}</div>
      <div class="pad"><div class="stats"><div><b>${n}</b>朵花</div><div><b>${S.logs.length}</b>次練習</div><div><b>${mins}</b>分鐘靜坐</div></div>
      <section><h2>我的足跡</h2>${all.length ? all.map(logItem).join('') : '<p class="soft">第一次練習之後，足跡會出現在這裡。</p>'}</section>
      <section><h2>保存與說明</h2>
      <details id="install"><summary>加到手機主畫面</summary><div class="small"><b>iPhone</b><ol><li>用 Safari 開啟這一頁</li><li>點「分享」圖示</li><li>選「加入主畫面」</li></ol><b>Android</b><ol><li>用 Chrome 開啟這一頁</li><li>點右上角的選單</li><li>選「加到主畫面」</li></ol><p>加好之後，請都從主畫面的圖示打開。</p></div></details>
      <details><summary>備份我的紀錄</summary><div><p class="small">紀錄只存在這支手機裡，只有妳自己看得到。換手機或清除瀏覽資料之前，請先備份。</p>
      <div class="btns">${PREVIEW ? '' : '<button type="button" class="btn line" data-file>存成備份檔</button>'}<button type="button" class="btn line" data-copy="backup">複製備份碼</button><button type="button" class="btn line" data-copy="text">複製成文字，自己收藏</button></div><textarea id="copybox" readonly hidden aria-label="要複製的內容"></textarea></div></details>
      <details><summary>從備份找回紀錄</summary><div><p class="small">選擇備份檔，或貼上備份碼。這支手機上原有的紀錄會保留，並加入備份裡的內容。</p>
      <div class="btns"><button type="button" class="btn line" data-pick>選擇備份檔</button></div><input type="file" id="file" accept=".json,application/json" hidden>
      <textarea id="paste" style="min-height:96px" aria-label="貼上備份碼" placeholder="把備份碼貼在這裡"></textarea><div class="btns"><button type="button" class="btn line" data-restore>找回紀錄</button></div></div></details>
      <details><summary>練習前請先確認</summary><div class="small"><p>若有以下情況，請先不要練習荷爾蒙瑜伽：</p><ul><li>嚴重的子宮內膜異位症、子宮肌瘤，或雌激素敏感型乳癌：建議改上一般瑜伽</li><li>任何與荷爾蒙相關的癌症：請先諮詢醫師</li><li>手術後，傷口尚未癒合</li><li>懷孕期間</li><li>急性精神病</li></ul></div></details>
      </section></div>`;
  },
};

function garden() {
  const xs = [30, 74, 118, 162, 206, 250, 294, 334], ys = [128, 82, 140, 70, 118, 64, 134, 88];
  return `<svg viewBox="0 0 364 250" role="group" aria-label="八週花園"><path d="M0 214Q90 196 182 212T364 206V250H0Z" fill="#e9c9b8"/>
    ${WEEKS.map((w, i) => { const x = xs[i], y = ys[i], on = !!S.lit[w.n], g = on ? '#8a9a6b' : '#d8c3b0';
      return `<g data-week="${w.n}" tabindex="0" role="button" aria-label="第 ${w.n} 週 ${w.theme}，${on ? '已點亮' : '還沒點亮'}"><rect x="${x - 22}" y="${y - 36}" width="44" height="${250 - y + 36}" fill="none" pointer-events="all"/>
      <path d="M${x} ${y}Q${x + (i % 2 ? 7 : -7)} ${(y + 216) / 2} ${x} 216" fill="none" stroke="${g}" stroke-width="2.4"/><path d="M${x} 190q${i % 2 ? 16 : -16} -4 ${i % 2 ? 18 : -18} -20q${i % 2 ? -16 : 16} 2 ${i % 2 ? -18 : 18} 20" fill="${g}"/>
      <g transform="translate(${x} ${y}) scale(${on ? .74 : .6})">${flower(w.n, on)}</g><text x="${x}" y="238" text-anchor="middle" font-size="13" fill="#6b4a40">${w.theme}</text></g>`; }).join('')}</svg>`;
}

const stamp = id => { const d = new Date(id); return `${md(d)}（${'日一二三四五六'[d.getDay()]}）${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const feelText = f => [...f.body, ...f.mood].join('、');
function logItem(l) {
  if (l.t === 'sit') return `<article class="log"><h3>${stamp(l.id)}</h3><p>靜坐 ${l.min} 分鐘</p></article>`;
  const b = feelText(l.before), a = feelText(l.after);
  return `<article class="log"><h3>${stamp(l.id)}</h3>${l.moves.length ? `<p>${esc(l.moves.join('、'))}</p>` : ''}
    ${b ? `<p class="small soft">練習前　${esc(b)}</p>` : ''}${a ? `<p class="small soft">練習後　${esc(a)}</p>` : ''}${l.note ? `<p>${esc(l.note)}</p>` : ''}
    <div class="acts"><button type="button" class="link" data-edit="${l.id}">修改</button><button type="button" class="link" data-del="${l.id}">刪除</button></div></article>`;
}

/* ---------- 導覽 ---------- */
const ico = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const TABS = [
  ['week', '本週', '<rect x="5" y="3.5" width="14" height="17" rx="3"/><path d="M9 9h6M9 13h4"/>'],
  ['practice', '練習', '<circle cx="12" cy="12" r="8.5"/><path d="M8 12.4l2.8 2.8L16 9.6"/>'],
  ['write', '書寫', '<path d="M5 19l1-4L16.5 4.5l3 3L9 18z"/><path d="M13 20h6"/>'],
  ['sit', '靜坐', '<circle cx="12" cy="6" r="2.6"/><path d="M12 10c-3 0-4 3-4.6 6M12 10c3 0 4 3 4.6 6M4 18.5c3-3 13-3 16 0-3 2-13 2-16 0z"/>'],
  ['garden', '護照', '<circle cx="12" cy="9" r="2"/><path d="M12 7c-3-6 3-6 0 0zM14 9c6-3 6 3 0 0zM12 11c3 6-3 6 0 0zM10 9c-6 3-6-3 0 0zM12 14v7"/>'],
];
function render(top) {
  app.innerHTML = (PREVIEW ? '<div class="try">試用版：八週內容都先打開給妳看</div>' : '') + pages[tab]();
  $('#nav').innerHTML = TABS.map(([k, t, d]) => `<button type="button" data-go="${k}" ${k === tab ? 'aria-current="page"' : ''}>${ico(d)}${t}</button>`).join('');
  if (tab === 'sit') drawSit();
  if (top) scrollTo(0, 0);
}
function go(t) { tab = t; render(true); try { history.replaceState(null, '', '#' + t); } catch (e) {} }

/* ---------- 冥想計時器 ---------- */
const T = { state: 'idle', left: 0, end: 0, total: 0, tick: null, lock: null, ctx: null };
function bell() {
  try {
    const c = T.ctx, t = c.currentTime + .05;
    [[196, .5, 7], [392.6, .28, 5], [587, .16, 4], [823, .08, 2.5]].forEach(([f, g, len]) => {
      const o = c.createOscillator(), a = c.createGain(); o.frequency.value = f;
      a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g * .6, t + .02); a.gain.exponentialRampToValueAtTime(.0001, t + len);
      o.connect(a).connect(c.destination); o.start(t); o.stop(t + len);
    });
  } catch (e) {}
}
async function wake(on) {
  try {
    if (on) { const l = await navigator.wakeLock.request('screen'); if (T.state === 'run') T.lock = l; else l.release(); }
    else { T.lock?.release(); T.lock = null; }
  } catch (e) {}
}
const secs = () => T.state === 'idle' ? S.min * 60 : Math.max(0, Math.ceil((T.state === 'run' ? T.end - Date.now() : T.left) / 1000));
function drawTime() {
  if (tab !== 'sit') return;
  const s = secs(), prog = T.state === 'idle' || T.state === 'done' ? 1 : 1 - s / (T.total * 60);
  $('#time').textContent = T.state === 'done' ? '' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  $('#bloom').innerHTML = flower(sel, true, prog);
}
function drawSit() {
  drawTime();
  $('#sitsub').textContent = { idle: '選一段時間，陪自己坐下來。', run: '花會隨著時間，慢慢打開。', pause: '沒關係，停一下。', done: `謝謝妳，為自己坐了 ${T.total} 分鐘。` }[T.state];
  $('#sitctl').innerHTML = {
    idle: () => `<div class="mins" role="group" aria-label="選擇分鐘">${[3, 5, 10, 15, 20, 30].map(m => `<button type="button" data-min="${m}" aria-pressed="${m === S.min}" aria-label="${m} 分鐘">${m}</button>`).join('')}</div><p class="small soft">分鐘</p><div class="btns"><button type="button" class="btn" data-t="start">開始</button></div>`,
    run: () => '<div class="btns"><button type="button" class="btn line" data-t="pause">暫停</button><button type="button" class="link" data-t="stop">先到這裡</button></div>',
    pause: () => '<div class="btns"><button type="button" class="btn" data-t="resume">繼續</button><button type="button" class="link" data-t="stop">先到這裡</button></div>',
    done: () => '<div class="btns"><button type="button" class="btn" data-go="practice">記下現在的感受</button><button type="button" class="link" data-t="reset">再坐一次</button></div>',
  }[T.state]();
}
function run() { T.state = 'run'; T.end = Date.now() + T.left; clearInterval(T.tick); T.tick = setInterval(tickSit, 500); wake(true); }
function finish(min) { clearInterval(T.tick); wake(false); T.total = min; T.state = 'done'; S.sits.push({ id: Date.now(), min }); save(); }
function tickSit() {
  if (T.state !== 'run') return;
  if (Date.now() >= T.end) { bell(); finish(T.total); if (tab === 'sit') drawSit(); else toast('靜坐時間到了'); }
  else drawTime();
}
const sit = {
  start() { try { T.ctx ??= new (window.AudioContext || window.webkitAudioContext)(); T.ctx.resume(); } catch (e) {} bell(); T.total = S.min; T.left = S.min * 60000; run(); },
  pause() { T.left = Math.max(0, T.end - Date.now()); T.state = 'pause'; clearInterval(T.tick); wake(false); },
  resume() { try { T.ctx?.resume(); } catch (e) {} run(); },
  stop() { const left = T.state === 'run' ? T.end - Date.now() : T.left, m = Math.floor((T.total * 60000 - left) / 60000); clearInterval(T.tick); if (m >= 1) finish(m); else { T.state = 'idle'; wake(false); } },
  reset() { T.state = 'idle'; },
};
document.addEventListener('visibilitychange', () => { if (!document.hidden && T.state === 'run') { try { T.ctx?.resume(); } catch (e) {} tickSit(); if (T.state === 'run') wake(true); } });

/* ---------- 備份 ---------- */
function asText() {
  const out = ['荷爾蒙瑜伽　我的練習紀錄', ''];
  if (S.letter) out.push('【寫給自己的信】', S.letter, '');
  WEEKS.forEach(w => S.answers[w.n] && out.push(`【第 ${w.n} 週　${w.theme}】`, w.ask, S.answers[w.n], ''));
  S.logs.forEach(l => out.push(stamp(l.id), l.moves.join('、'), feelText(l.before) && '練習前：' + feelText(l.before), feelText(l.after) && '練習後：' + feelText(l.after), l.note, ''));
  const m = S.sits.reduce((a, s) => a + s.min, 0); if (m) out.push(`靜坐共 ${m} 分鐘`);
  return out.filter((x, i) => x || out[i - 1]).join('\n');
}
async function copy(kind) {
  const t = kind === 'text' ? asText() : JSON.stringify(S), box = $('#copybox');
  try { await navigator.clipboard.writeText(t); toast('已複製，可以貼到備忘錄收好'); }
  catch (e) { box.hidden = false; box.value = t; box.focus(); box.select(); toast('請長按選取，再複製'); }
}
async function file() {
  const d = new Date(), name = `hormone-yoga-backup-${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}.json`;
  const f = new File([JSON.stringify(S)], name, { type: 'application/json' });
  if (/iPhone|iPad|Android/i.test(navigator.userAgent) && navigator.canShare?.({ files: [f] })) {
    try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function restore(text) {
  let b; try { const raw = JSON.parse(text); if (!raw || !Array.isArray(raw.logs)) throw 0; b = clean(raw); } catch (e) { toast('這份備份讀不出來，請確認是否完整'); return; }
  const both = (x, y) => !x || x === y || y?.includes(x) ? y || x : !y || x.includes(y) ? x : `${x}\n\n${y}`;
  const byId = (x, y) => [...new Map([...y, ...x].map(i => [i.id, i])).values()].sort((p, q) => p.id - q.id);
  WEEKS.forEach(w => { const t = both(S.answers[w.n], b.answers[w.n]); if (t) S.answers[w.n] = t; });
  S.lit = { ...b.lit, ...S.lit }; S.letter = both(S.letter, b.letter) || ''; S.custom = [...new Set([...S.custom, ...b.custom])];
  S.logs = byId(S.logs, b.logs); S.sits = byId(S.sits, b.sits);
  if (save()) { render(true); toast('紀錄都回來了'); }
}

/* ---------- 操作 ---------- */
const flip = (a, v) => { const i = a.indexOf(v); i < 0 ? a.push(v) : a.splice(i, 1); };
const redraw = f => { const y = scrollY; render(); scrollTo(0, y); $(f)?.focus({ preventScroll: true }); };
const press = (b, on) => b.setAttribute('aria-pressed', on);
const newDraft = () => { S.draft = { ...session(), id: null }; };
document.addEventListener('click', e => {
  const b = e.target.closest('button,[data-week]'); if (!b) return;
  const D = b.dataset;
  if (D.go) { go(D.go); if (D.open) { const el = $('#' + D.open); el.open = true; el.scrollIntoView(); } }
  else if (D.sel) { sel = +D.sel; redraw(`[data-sel="${sel}"]`); }
  else if (D.week) { sel = +D.week; go('week'); }
  else if (D.lit) { S.lit[D.lit] = Date.now(); if (save()) { go('garden'); toast(`第 ${D.lit} 朵花，為妳盛開`); } }
  else if (D.unlit) { delete S.lit[D.unlit]; save(); render(); }
  else if (D.feel) { const [w, k] = D.feel.split('.'), a = S.draft[w][k]; flip(a, D.v); press(b, a.includes(D.v)); save(); }
  else if (D.move) { flip(S.draft.moves, D.move); save(); redraw(`[data-move="${CSS.escape(D.move)}"]`); }
  else if (D.group) { const n = moveGroups()[D.group].items.map(i => i[0]), all = n.every(x => S.draft.moves.includes(x)); S.draft.moves = S.draft.moves.filter(x => !n.includes(x)); if (!all) S.draft.moves.push(...n); save(); redraw(`[data-group="${D.group}"]`); }
  else if (D.rm) { S.custom = S.custom.filter(x => x !== D.rm); S.draft.moves = S.draft.moves.filter(x => x !== D.rm); save(); render(); }
  else if ('savelog' in D) saveLog();
  else if ('cancel' in D) { newDraft(); save(); go('garden'); }
  else if (D.edit) { const l = S.logs.find(x => x.id === +D.edit); S.draft = { ...session(JSON.parse(JSON.stringify(l))), id: l.id }; save(); go('practice'); }
  else if (D.del) { if (D.sure) { S.logs = S.logs.filter(x => x.id !== +D.del); if (S.draft.id === +D.del) newDraft(); save(); const y = scrollY; render(); scrollTo(0, y); toast('已刪除'); } else { D.sure = 1; b.textContent = '確定刪除'; } }
  else if (D.min) { S.min = +D.min; save(); drawSit(); }
  else if (D.t) { sit[D.t](); drawSit(); }
  else if (D.copy) copy(D.copy);
  else if ('file' in D) file();
  else if ('pick' in D) $('#file').click();
  else if ('restore' in D) restore($('#paste').value);
});
document.addEventListener('keydown', e => { const g = e.target.closest?.('g[data-week]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); sel = +g.dataset.week; go('week'); } });
function saveLog() {
  const d = S.draft;
  if (!d.moves.length && !feelText(d.before) && !feelText(d.after) && !d.note.trim()) return toast('先點一個感受，或寫一句話');
  const { id, ...rest } = d, old = S.logs.find(l => l.id === id);
  if (old) Object.assign(old, rest); else S.logs.push({ ...rest, id: Date.now(), week: nowWeek() });
  newDraft();
  if (save()) { go('garden'); toast('收好了，謝謝妳陪伴自己'); }
}
document.addEventListener('submit', e => {
  e.preventDefault(); const v = $('#addmove').value.trim(); if (!v) return;
  if (!S.custom.includes(v)) S.custom.push(v); if (!S.draft.moves.includes(v)) S.draft.moves.push(v);
  save(); const y = scrollY; render(); scrollTo(0, y);
});
document.addEventListener('input', e => {
  const { id, value } = e.target;
  if (id === 'note') S.draft.note = value; else if (id === 'answer') S.answers[sel] = value; else if (id === 'letter') S.letter = value; else return;
  if (save()) { const s = $(id === 'letter' ? '#saved2' : '#saved'); if (s) s.textContent = '已存在妳的手機裡'; }
});
document.addEventListener('change', e => { if (e.target.id === 'file' && e.target.files[0]) e.target.files[0].text().then(restore); });
// 同時開兩個分頁時，以最新的紀錄為準
addEventListener('storage', e => { if (e.key === KEY) { S = load(); if (!/TEXTAREA|INPUT/.test(document.activeElement?.tagName)) render(); } });
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (pages[h] && h !== tab) { tab = h; render(true); } });

if (pages[location.hash.slice(1)]) tab = location.hash.slice(1);
render();
if (!PREVIEW) { navigator.storage?.persist?.().catch(() => {}); if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {}); }
}
