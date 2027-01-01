/* Quick refreshers: one small card for a word you may want to see again. No libraries, no network.
   Needs recap.data.js first. Keeps only two things, both in this browser: words you switched off, and where to go back to. */
(() => {
'use strict';
const D = window.RECAP_DATA;
if (!D) return;
const BY = Object.fromEntries(D.items.map(i => [i.id, i]));
const me = document.currentScript, BASE = me && me.src ? me.src.replace(/[^/]*$/, '') : '';
const store = (kind, key, val) => { try { const s = window[kind]; if (val === undefined) return JSON.parse(s.getItem(key)); val === null ? s.removeItem(key) : s.setItem(key, JSON.stringify(val)); } catch { } return null; };
const off = () => new Set(store('localStorage', 'recap.off') || []);
const setOff = (id, yes) => { const s = off(); yes ? s.add(id) : s.delete(id); store('localStorage', 'recap.off', [...s]); };

const el = (tag, at = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(at)) k.startsWith('on') ? n.addEventListener(k.slice(2), v) : v != null && n.setAttribute(k, v); n.append(...kids.flat().filter(x => x != null && x !== '')); return n; };
const btn = (text, fn, cls = '') => el('button', { type: 'button', class: cls, onclick: fn }, text);

/* ---------- look ---------- */
const CSS = `
.rc-t{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer;text-decoration:underline dashed;text-decoration-thickness:1px;text-underline-offset:.22em;text-decoration-color:color-mix(in srgb,currentColor 45%,transparent)}
.rc-t:hover,.rc-t[aria-expanded=true]{text-decoration-color:currentColor}
.rc-box{--bg:#fff;--ink:#33303a;--soft:#6d6873;--accent:#427050;--tint:#e5f3e9;--edge:#cfe3d5;--fill:#badec5;--on:#2f5039;color:var(--ink);font:16px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif,"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji";text-align:left}
.rc-box button{font:inherit;cursor:pointer;min-height:40px;border-radius:99px;border:1px solid var(--edge);background:var(--bg);color:var(--ink);padding:5px 16px}
.rc-box a.rc-go,.rc-box button.rc-go{display:inline-flex;align-items:center;min-height:40px;border-radius:99px;border:0;background:var(--fill);color:var(--on);padding:5px 18px;text-decoration:none;font-weight:650}
.rc-box :focus-visible,.rc-t:focus-visible{outline:3px solid #6b7fd7;outline-offset:2px}
.rc-card{position:absolute;inset:auto;margin:0;color:var(--ink);z-index:2147483000;box-sizing:border-box;width:min(320px,calc(100vw - 16px));max-height:calc(100vh - 16px);overflow:auto;background:var(--bg);border:1px solid var(--edge);border-radius:20px;padding:14px 16px;box-shadow:0 18px 50px rgb(30 20 45/.28)}
.rc-card h2{margin:0 40px 4px 0;font-size:1.1rem;line-height:1.3;color:var(--accent)}
.rc-card p{margin:6px 0 0}
.rc-card .rc-x{position:absolute;right:8px;top:8px;width:40px;padding:0;border:0;color:var(--soft)}
.rc-card svg{display:block;width:100%;height:76px;margin-top:8px}
.rc-card img{display:block;max-width:100%;max-height:120px;border-radius:12px;margin-top:8px}
.rc-ask{background:var(--tint);border-radius:14px;padding:8px 12px;margin-top:10px}
.rc-ask p{margin:0 0 6px}
.rc-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.rc-foot{margin-top:10px;justify-content:space-between}
.rc-foot button{color:var(--soft);font-size:.9rem}
.rc-parts{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.rc-parts span{background:var(--tint);border-radius:10px;padding:2px 10px}
@media (max-width:640px){.rc-card{position:fixed;left:8px!important;right:8px;top:auto!important;bottom:8px;width:auto;max-height:72vh}}
svg.rc-pic text{font:13px system-ui,sans-serif,"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji";fill:var(--ink);text-anchor:middle}
svg.rc-pic .big{font-size:26px}
svg.rc-pic .line{stroke:var(--accent);stroke-width:2;fill:none;stroke-linecap:round}
svg.rc-pic .dot{fill:var(--accent)}svg.rc-pic .alt{fill:#d9825b}svg.rc-pic .soft{fill:var(--tint);stroke:var(--edge);stroke-width:2}
@keyframes rc-slide{from{transform:translateX(0)}to{transform:translateX(var(--dx))}}
@keyframes rc-drift{to{transform:translate(var(--dx),var(--dy))}}
@keyframes rc-pulse{50%{opacity:.25}}
.rc-slide{animation:rc-slide 2.4s ease-in-out infinite alternate}
.rc-drift{animation:rc-drift 3s ease-in-out infinite alternate}
.rc-pulse{animation:rc-pulse 2s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.rc-slide,.rc-drift,.rc-pulse{animation:none!important}}
@media print{.rc-card{display:none}.rc-t{text-decoration:none}}`;
document.head.append(el('style', {}, CSS));

const dark = () => { const h = document.documentElement; if (h.hasAttribute('data-night') || h.dataset.theme === 'dark') return true; return h.dataset.theme !== 'light' && !h.hasAttribute('data-pal') && matchMedia('(prefers-color-scheme:dark)').matches; };
function paint(node, subject = 'biology') {
  const night = dark(), t = (D.theme[subject] || D.theme.biology)[night ? 'dark' : 'light'];
  const v = { bg: night ? t.page : '#fff', ink: night ? '#f3eef5' : '#33303a', soft: night ? '#c6bfcc' : '#6d6873', accent: t.accent, tint: t.soft, edge: t.line, fill: t.button, on: t.on_button };
  for (const [k, x] of Object.entries(v)) node.style.setProperty('--' + k, x);
}

/* ---------- small pictures ---------- */
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const T = (x, y, s, c = '') => `<text x="${x}" y="${y}"${c && ` class="${c}"`}>${esc(s)}</text>`;
const C = (x, y, r, c = 'dot', more = '') => `<circle cx="${x}" cy="${y}" r="${r}" class="${c}" ${more}/>`;
const P = (d, c = 'line') => `<path d="${d}" class="${c}"/>`;
const arrow = x => P(`M${x - 9} 28h18m-6-5 6 5-6 5`);
const move = (cls, dx, dy = 0, delay = 0) => `class="${cls}" style="--dx:${dx}px;--dy:${dy}px;animation-delay:${delay}s"`;
const PIC = {
  flow: p => p.v.map(([i, l], n) => T(40 + 80 * n, 38, i, 'big') + T(40 + 80 * n, 66, l)).join('') + arrow(80) + arrow(160),
  pair: p => p.v.map(([i, l], n) => T(62 + 116 * n, 38, i, 'big') + T(62 + 116 * n, 66, l)).join('') + T(120, 36, p.mid, 'big'),
  atoms: ({ kind }) => {
    const atom = (x, label, r = 22) => C(x, 38, r, 'soft') + T(x, 43, label);
    if (kind === 'atom') return C(120, 38, 34, 'soft') + C(120, 38, 10, 'alt') + T(120, 43, '+') + `<g ${move('rc-pulse', 0)}>${C(86, 38, 5)}${C(137, 9, 5)}</g>` + T(46, 43, 'electron') + T(196, 43, 'nucleus') + P('M132 38h34');
    if (kind === 'shells') return C(120, 38, 36, 'soft') + C(120, 38, 20, 'soft') + C(120, 38, 7, 'alt') + C(100, 38, 4) + C(140, 38, 4) + `<g ${move('rc-pulse', 0)}>${C(120, 2, 5)}${C(120, 74, 5)}${C(84, 38, 5)}${C(156, 38, 5)}</g>` + T(196, 16, 'outer') + P('M176 14 152 24');
    if (kind === 'share') return atom(96, 'H', 30) + atom(144, 'H', 30) + `<g ${move('rc-pulse', 0)}>${C(120, 28, 5)}${C(120, 50, 5)}</g>` + T(202, 43, 'shared');
    if (kind === 'give') return atom(56, 'Na⁺') + atom(184, 'Cl⁻') + `<g ${move('rc-slide', 62)}>${C(88, 22, 5)}</g>` + T(120, 66, 'e⁻ moves over');
    if (kind === 'polar') return P('M120 30 92 58M120 30l28 28') + atom(120, 'O', 20).replace(/cy="38"/, 'cy="28"').replace('y="43"', 'y="33"') + C(90, 60, 12, 'soft') + C(150, 60, 12, 'soft') + T(90, 65, 'H') + T(150, 65, 'H') + T(162, 24, 'δ−') + T(62, 66, 'δ+') + T(178, 66, 'δ+');
    return atom(46, 'O') + atom(100, 'H', 13) + atom(196, 'O') + P('M68 38h19') + `<g ${move('rc-pulse', 0)}>${P('M118 38h6m8 0h6m8 0h6m8 0h6')}</g>` + T(146, 66, 'weak pull');
  },
  hill: () => P('M14 56H60C90 56 92 12 120 12S150 68 180 68h46') + P('M14 56h106M120 52V18m-5 7 5-7 5 7') + T(192, 30, 'energy needed') + `<g ${move('rc-pulse', 0)}>${C(40, 49, 6, 'alt')}</g>`,
  scale: p => Array.from({ length: 15 }, (_, i) => `<rect x="${15 + i * 14}" y="24" width="14" height="22" fill="hsl(${i * 19} 62% 62%)"/>`).join('') + p.ticks.map((t, i) => T(22 + i * 98, 18, t)).join('') + T(40, 66, p.l) + T(120, 66, p.m) + T(200, 66, p.r),
  dots: ({ mem, fast }) => {
    let s = `<rect x="6" y="6" width="228" height="68" rx="14" class="soft"/>` + (mem ? P('M120 8v22M120 50v22') + P('M113 8v22m14-22v22M113 50v22m14-22v22') : '');
    for (let i = 0; i < 14; i++) { const x = fast ? 24 + (i * 47) % 192 : 20 + (i % 4) * 17, y = 18 + (i * 23) % 46, dx = fast ? (i % 2 ? 22 : -22) : (i % 3 ? 118 - (i % 5) * 9 : 14), dy = ((i * 13) % 21) - 10; s += `<g ${move('rc-drift', mem ? (i % 3 ? 14 : 150) : dx, mem ? 40 - y : dy, -(fast ? i * .13 : i * .21))}${fast ? ' data-fast' : ''}>${C(x, y, 4)}</g>`; }
    if (!mem && !fast) s += P('M70 66h96m-7-5 7 5-7 5') + T(40, 70, 'many') + T(198, 70, 'few');
    if (fast) s += T(120, 70, 'faster = warmer');
    return s;
  },
  cell: ({ bits }) => `<rect x="46" y="6" width="148" height="68" rx="34" class="soft"/>` + C(98, 40, 20, 'dot', 'opacity=".55"') + (bits ? `<ellipse cx="150" cy="26" rx="17" ry="9" class="alt"/><ellipse cx="152" cy="54" rx="15" ry="8" class="alt"/>` + T(22, 44, '🧬') + P('M34 40h48') + T(218, 44, '🏭') : P('M82 36q10-10 18 2t14 4') + T(152, 46, 'cell') + T(34, 72, 'membrane') + P('M34 58 50 50')),
  split: p => { const n = p.n, h = 72 / n; let s = C(56, 40, 24, 'soft') + T(56, 45, p.a); for (let i = 0; i < n; i++) { const y = 4 + h * i + h / 2; s += P(`M82 40 150 ${y}`) + C(172, y, Math.min(17, h / 2), 'soft') + T(172, y + 4.5, p.b); } return s + `<g ${move('rc-slide', 56)}>${C(88, 40, 4, 'alt')}</g>`; },
  grid: p => { let s = ''; p.side.forEach((a, r) => { s += T(72, 39 + r * 26, a); p.top.forEach((b, c) => { if (!r) s += T(108 + c * 48, 14, b); s += `<rect x="${86 + c * 48}" y="${22 + r * 26}" width="44" height="23" rx="6" class="soft"/>` + T(108 + c * 48, 38 + r * 26, [b, a].sort().join('')); }); }); return s; },
  helix: () => { let s = P('M20 40c25-40 50-40 75 0s50 40 75 0 35-30 50-10') + P('M20 40c25 40 50 40 75 0s50-40 75 0 35 30 50 10'); ['AT', 'GC', 'TA', 'CG'].forEach((b, i) => { const x = 58 + i * 40 - (i % 2 ? 3 : 0); s += `<g ${move('rc-pulse', 0, 0, -i * .4)}>${T(x, 34, b[0])}${T(x, 58, b[1])}</g>`; }); return s; },
  bars: p => p.v.map(([l, h], i) => `<rect x="${70 + i * 62}" y="${60 - h * .7}" width="38" height="${h * .7}" rx="5" class="${i ? 'alt' : 'dot'}"/>` + T(89 + i * 62, 75, l)).join(''),
  line: () => P('M40 8v54h170') + P('M40 58 80 44 118 40 160 20 200 14') + T(20, 36, 'y') + T(124, 76, 'x') + `<g ${move('rc-pulse', 0)}>${C(160, 20, 5, 'alt')}</g>`,
  tree: () => P('M20 40h40M60 40V18h60M60 40v22h130M120 18V8h70M120 18v18h70') + C(60, 40, 4) + `<g ${move('rc-pulse', 0)}>${C(120, 18, 6, 'alt')}</g>` + T(206, 13, '🧑') + T(206, 41, '🐒') + T(206, 67, '🐸'),
};
function picture(item) {
  const box = el('div'); box.innerHTML = `<svg class="rc-pic" viewBox="0 0 240 80" role="img" aria-label="${esc('Picture: ' + item.name)}">${PIC[item.pic.t](item.pic)}</svg>`;
  return box.firstChild;
}

/* ---------- the one small card ---------- */
let card = null, owner = null, pinned = false, inTimer = 0, outTimer = 0, quiet = false;
function close(refocus) {
  clearTimeout(inTimer); clearTimeout(outTimer);
  if (!card) return;
  const b = owner; card.remove(); card = owner = null; pinned = false;
  if (b) { b.setAttribute('aria-expanded', 'false'); if (refocus && b.isConnected) { quiet = true; b.focus(); quiet = false; } }
}
function place() {
  if (!card || !owner) return;
  const r = owner.getBoundingClientRect(), w = card.offsetWidth, h = card.offsetHeight;
  const under = r.bottom + h + 8 < innerHeight || r.top < h + 8;
  card.style.left = scrollX + Math.max(8, Math.min(document.documentElement.clientWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
  card.style.top = scrollY + (under ? r.bottom + 8 : r.top - h - 8) + 'px';
}
function show(anchor, subject, label, kids) {
  if (owner === anchor) return card;
  close();
  card = el('div', { class: 'rc-box rc-card', role: 'dialog', 'aria-label': label, tabindex: '-1', id: 'rc-card' }, btn('✕', () => close(true), 'rc-x'), kids);
  card.firstChild.setAttribute('aria-label', 'Close');
  paint(card, subject);
  card.addEventListener('pointerenter', () => clearTimeout(outTimer));
  card.addEventListener('pointerleave', e => e.pointerType === 'mouse' && leave());
  owner = anchor; anchor.setAttribute('aria-expanded', 'true');
  card.setAttribute('popover', 'manual'); document.body.append(card); try { card.showPopover(); } catch { }  // above any pop-up the page has open
  place();
  return card;
}
const leave = () => { clearTimeout(inTimer); if (!pinned) outTimer = setTimeout(close, 350); };

function refresher(anchor, id) {
  const it = BY[id];
  const said = el('p', { role: 'status' });
  const answer = yes => () => { said.textContent = `${yes === it.check.yes ? 'Yes, that’s it.' : 'Not quite.'} ${it.check.yes ? 'Yes' : 'No'}: ${it.check.why}`; place(); };
  return show(anchor, it.subject, 'Quick refresher: ' + it.name, [
    el('h2', {}, el('span', { 'aria-hidden': 'true' }, it.icon + ' '), it.name), el('p', {}, it.line), picture(it),
    el('div', { class: 'rc-ask' }, el('p', {}, el('b', {}, 'Remember? '), it.check.q), el('div', { class: 'rc-row' }, btn('Yes', answer(true)), btn('No', answer(false))), said),
    el('div', { class: 'rc-row rc-foot' }, el('a', { class: 'rc-go', href: pageFor(id), onclick: () => remember(id) }, 'A bit more →'), btn('I’ve got this', () => dismiss(id)))]);
}
/* A vocabulary word, shown in the very same card. w = {term, meaning, parts:[[part, language, meaning]], img, credit, creditUrl, extra:[nodes], subject} */
function word(anchor, w) {
  return show(anchor, w.subject, 'Word: ' + w.term, [
    el('h2', {}, el('span', { 'aria-hidden': 'true' }, '🔤 '), w.term),
    w.parts && el('div', { class: 'rc-parts' }, w.parts.map(([a, , m]) => el('span', {}, el('b', {}, a), ' ' + m))),
    el('p', {}, w.meaning),
    w.img && el('img', { src: w.img, alt: 'Picture: ' + w.term }),
    w.credit && el('p', {}, el('small', {}, w.creditUrl ? el('a', { href: w.creditUrl, target: '_blank', rel: 'noopener noreferrer' }, w.credit) : w.credit)),
    ...(w.extra || [])]);
}

/* hover, tap and keyboard for any button that opens the card */
function bind(b, open) {
  b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-expanded', 'false');
  b.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse' || quiet) return; clearTimeout(outTimer); if (owner !== b && !pinned) inTimer = setTimeout(() => open(b), 220); });
  b.addEventListener('pointerleave', e => e.pointerType === 'mouse' && leave());
  b.addEventListener('click', e => {
    e.preventDefault(); e.stopPropagation(); clearTimeout(inTimer);
    if (owner === b && pinned) return close(true);
    open(b); pinned = true;
    if (e.detail === 0) card.focus();           // Enter or Space: move into the card
  });
  return b;
}
const bindWord = (b, data) => { b.removeAttribute('title'); b.onclick = null; return bind(b, x => word(x, typeof data === 'function' ? data(x) : data)); };
document.addEventListener('click', e => { if (card && !card.contains(e.target) && !e.composedPath().includes(card)) close(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && card) { e.preventDefault(); e.stopPropagation(); close(true); } }, true);
document.addEventListener('focusin', e => { if (card && !card.contains(e.target) && e.target !== owner) close(); });
addEventListener('resize', place);
addEventListener('hashchange', () => close());

/* ---------- finding the words ---------- */
const SKIP = 'a,button,input,textarea,select,label,summary,h1,h2,h3,figure,figcaption,code,pre,svg,script,style,.w,.rc-t,.rc-box,[data-norecap]';
const reOf = it => {
  const list = [...it.match].sort((a, b) => b.length - a.length).map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const exact = it.match.some(s => /[A-Z⁺⁻]/.test(s.slice(1)) || /^[A-Z]{2}/.test(s));
  return new RegExp('(?<![\\p{L}\\p{N}-])(' + list.join('|') + ')(?![\\p{L}\\p{N}-])', exact ? 'u' : 'iu');
};
const unmark = id => document.querySelectorAll(`.rc-t[data-rc="${id}"]`).forEach(b => b.replaceWith(b.textContent));
/* mark(element, {concept, max}) : underline the first mention of up to five things this page takes for granted */
function mark(root, { concept, max = 5 } = {}) {
  const done = off(), had = new Set([...document.querySelectorAll('.rc-t[data-rc]')].map(b => b.dataset.rc));
  const wanted = concept && D.needs[concept];
  const pool = (wanted ? wanted.map(id => BY[id]) : D.items).filter(it => it && !done.has(it.id) && !had.has(it.id) && !it.taught.includes(concept));
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => { const p = n.parentElement; return !p || p.closest(SKIP) || p.closest('[hidden]') ? 2 : 1; } });
  const texts = []; while (walk.nextNode()) texts.push(walk.currentNode);
  let found = [];
  for (const it of pool) {
    const re = reOf(it);
    for (let i = 0; i < texts.length; i++) { const m = re.exec(texts[i].data); if (m) { found.push({ it, i, at: m.index, len: m[0].length }); break; } }
  }
  found = found.slice(0, Math.max(0, max - had.size));          // the page's own list comes first
  found.sort((a, b) => b.i - a.i || b.at - a.at);               // cut from the end so positions stay true
  let last = { i: -1, at: 0 };
  for (const f of found) {
    if (f.i === last.i && f.at + f.len > last.at) continue;     // two entries on the same words
    last = f;
    const a = texts[f.i].splitText(f.at); a.splitText(f.len);
    const b = el('button', { type: 'button', class: 'rc-t', 'data-rc': f.it.id }, a.data);
    a.replaceWith(b); bind(b, x => refresher(x, f.it.id));
  }
  comeBack();
}
function dismiss(id) {
  setOff(id, true); const next = owner && owner.closest('p,li,div');
  close(); unmark(id);
  if (next) { next.setAttribute('tabindex', '-1'); next.focus({ preventScroll: true }); }
  const note = el('div', { class: 'rc-box rc-card', role: 'status' }, el('p', {}, `Done. “${BY[id].name}” won’t be underlined again.`), btn('Undo', () => { setOff(id, false); note.remove(); }));
  paint(note, BY[id].subject); note.style.cssText += ';position:fixed;left:8px;bottom:8px;top:auto';
  document.body.append(note); setTimeout(() => note.remove(), 6000);
}

/* ---------- to the longer page and back to the same spot ---------- */
let hooks = { page: BASE + 'recap.html', state: () => null, restore: () => { } };
const config = o => { Object.assign(hooks, o); };
const pageFor = id => `${hooks.page}?id=${encodeURIComponent(id)}`;
const remember = id => store('sessionStorage', 'recap.back', { url: location.href, y: scrollY, id, state: hooks.state(), go: false });
function comeBack() {
  const s = store('sessionStorage', 'recap.back');
  if (!s || !s.go || s.url !== location.href) return;
  store('sessionStorage', 'recap.back', null);
  hooks.restore(s.state);
  requestAnimationFrame(() => requestAnimationFrame(() => { scrollTo({ top: s.y, behavior: 'instant' }); const b = document.querySelector(`.rc-t[data-rc="${s.id}"]`); if (b) { quiet = true; b.focus({ preventScroll: true }); quiet = false; } }));
}

window.Recap = { data: D, items: BY, mark, config, comeBack, bind, bindWord, word, close, picture, paint, el, btn, off, setOff, store };
})();
