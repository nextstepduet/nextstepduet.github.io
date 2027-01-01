/* One case, one screen at a time. Position is kept in this browser under "inq1"; nothing is sent. */
(() => {
const $ = (t, a = {}, ...k) => { const e = document.createElement(t); for (const [n, x] of Object.entries(a)) n.startsWith('on') ? e.addEventListener(n.slice(2), x) : n === 'html' ? e.innerHTML = x : x != null && x !== false && e.setAttribute(n, x); e.append(...k.filter(x => x != null)); return e; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), rich = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const STEPS = { notice: ['❗', 'Notice'], guess: ['🤔', 'Guess'], test: ['🔧', 'Test'], look: ['👀', 'Look'], explain: ['🗝️', 'Explain'], doubt: ['🌀', 'Doubt'], next: ['👉', 'Next'] };
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const TOOLS = {
  variable: { icon: '🃏', name: 'Variable card', say: 'Change **one** thing. Measure **one** thing. Keep the rest the same.', pic: { kind: 'potato', after: 1, alt: 'Two glasses. Only the salt differs.' } },
  control: { icon: '⚖️', name: 'Control check', say: 'Cover the test with your hand. Is there a twin beside it, the same except for one thing? That twin is the **control**.', pic: { kind: 'balloon', after: 1, alt: 'Two bottles. Only the sugar differs.' } },
  repeat: { icon: '🎲', name: 'Do it again', say: 'Each dot is one try. The box shows where the true average probably is. Watch it.', again: 1 },
  read: { icon: '📏', name: 'Three questions', say: '**1** What is up the side? **2** Where does it start? **3** What does one dot or bar stand for?', pic: { kind: 'bars', top: 10, items: [{ label: 'A', v: 6 }, { label: 'B', v: 8, c: 'pink' }], alt: 'A plain bar chart' } },
  ladder: { icon: '🧗', name: 'Evidence ladder', say: 'Higher is stronger. No rung is called **certain**.', pic: { kind: 'ladder', at: 2, alt: 'A ladder: one story, a fair test, done again, other methods agree' } }
};
INQ.TOOLS = TOOLS; INQ.STEPS = STEPS;
const mem = { get() { try { const o = JSON.parse(localStorage.inq1 || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch { return {}; } }, set(f) { const o = this.get(); f(o); try { localStorage.inq1 = JSON.stringify(o); } catch {} } };
INQ.mem = mem; INQ.$ = $; INQ.rich = rich;

function tool(id) {
  const t = TOOLS[id], box = $('div', { class: 'pic' }), d = $('dialog', { 'aria-label': t.name }, $('h2', {}, `${t.icon} ${t.name}`), box, $('p', { html: rich(t.say) })), row = $('div', { class: 'row' }), back = document.activeElement;
  if (t.again) { const xs = []; const add = () => { for (let i = 0; i < 3; i++) xs.push([9, -14, 21, -6, 15, -19, 3, -11, 18, -3, 7, -16, 12, -8, 1, 10, -12, 5, -2, 14, -9, 4, -5, 8][xs.length % 24]); const n = xs.length, m = xs.reduce((a, b) => a + b) / n, sd = Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / (n - 1)), w = 2 * sd / Math.sqrt(n), y = q => 160 - q * 4.2; box.innerHTML = `<svg viewBox="0 0 480 320" role="img" aria-label="${n} tries. The box is ${Math.round(w * 2)} wide."><rect x="60" y="${y(m + w)}" width="360" height="${2 * w * 4.2}" rx="12" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="3"/><path d="M60 ${y(m)}H420" stroke="var(--accent)" stroke-width="4"/>${xs.map((q, i) => `<circle cx="${80 + i * 14}" cy="${y(q)}" r="8" fill="var(--pinkd)"/>`).join('')}</svg>`; if (n >= 24) more.disabled = true; }; const more = $('button', { onclick: add }, 'Try 3 more'); add(); row.append(more); } else INQ.draw(box, t.pic);
  row.append($('button', { class: 'go', onclick: () => d.close() }, 'Got it')); d.append(row); d.addEventListener('close', () => { d.remove(); back?.focus?.(); }); document.body.append(d); d.showModal();
}

INQ.play = (main, C, opt = {}) => {
  let at = Math.min(Math.max(0, mem.get().at?.[C.id] ?? 0), C.screens.length - 1), guess = mem.get().guess?.[C.id] ?? null, picked = null, timer = 0; const own = {};
  if (opt.start != null) at = opt.start;
  const total = [...new Set(C.screens.map(s => s.step))];
  const text = s => s.replaceAll('{guess}', guess ?? 'nothing yet');
  const show = (host, pic) => { clearTimeout(timer); if (!pic.frames) return INQ.draw(host, pic); const F = pic.frames.map(f => ({ ...pic, ...f, frames: null })); if (calm.matches) return INQ.draw(host, F.at(-1)); let i = 0; const step = () => { INQ.draw(host, F[i]); if (++i < F.length) timer = setTimeout(step, pic.ms || 1300); }; step(); };
  const go = n => { at = n; picked = null; mem.set(o => { (o.at ||= {})[C.id] = at; }); paint(true); };
  const finish = to => { mem.set(o => { (o.done ||= {})[C.id] = 1; delete o.at?.[C.id]; }); INQ.works?.finished(C); location.href = typeof to === 'string' ? to : opt.home || 'index.html'; };
  const next = () => at + 1 < C.screens.length ? go(at + 1) : finish();
  let host;
  function paint(moved) {
    const s = C.screens[at], i = total.indexOf(s.step), [ic, name] = STEPS[s.step];
    const top = $('div', { class: 'top' }, $('span', { class: 'step', html: `<span aria-hidden="true">${ic}</span> ${name}` }), $('span', { class: 'dots', 'aria-hidden': 'true' }, ...total.map((_, j) => $('i', { class: j === i ? 'now' : C.screens.slice(0, at).some(x => x.step === total[j]) ? 'was' : '' }))), $('a', { class: 'btn quiet', href: opt.home || 'index.html', 'aria-label': 'Stop here. Your place is kept.' }, 'Stop'));
    if (!host) host = $('div', { class: 'pic' });
    const c = picked != null ? s.choices[picked] : null, say = $('p', { class: 'say', tabindex: -1, html: rich(text(s.say)) }), body = $('div'), row = $('div', { class: 'row' });
    const fits = c && (c.ok || c.okIf?.includes(guess) || (c.okIf && guess == null)), done = c && (s.free || fits);
    if (s.mine) { const G = own[at] ||= s.mine.map(m => ({ label: m, v: [null, null, null] })); const re = () => INQ.draw(host, { kind: 'mine', groups: G, alt: G.map(g => g.label + ': ' + g.v.filter(x => x != null).join(', ')).join('; ') }); body.append($('div', { class: 'mine' }, ...G.map(g => $('div', {}, $('span', {}, g.label), ...g.v.map((x, j) => $('input', { inputmode: 'decimal', 'aria-label': `${g.label}, try ${j + 1}`, value: x, oninput: e => { const n = parseFloat(e.target.value.replace(',', '.')); g.v[j] = Number.isFinite(n) ? n : null; re(); } })))))); }
    if (s.choices && !c) { body.append($('div', { class: 'pick' + (s.pics ? ' pics' : '') }, ...s.choices.map((k, j) => $('button', { 'data-pick': j, onclick: () => { picked = j; if (s.keep) { guess = k.id || k.t; mem.set(o => { (o.guess ||= {})[C.id] = guess; }); } paint(true); }, html: s.pics ? INQ.model(k.id) + esc(k.t) : esc(k.t) })))); }
    else { if (c) body.append($('p', { class: 'reply' + (done ? '' : ' no'), role: 'status', html: rich(text(fits || !c.miss ? c.reply : c.miss)) }));
      if (c && !done) row.append($('button', { class: 'go', 'data-go': 'again', onclick: () => { picked = null; paint(true); } }, 'Try another'));
      else { if (c?.href) row.append($('a', { class: 'btn', href: c.href, onclick: e => { e.preventDefault(); finish(c.href); } }, 'Open it')); row.append($('button', { class: 'go', 'data-go': 'next', onclick: next }, at + 1 < C.screens.length ? s.go || 'Next' : 'Done')); } }
    if (s.tool && !(c && done)) row.append($('button', { class: 'tool', 'data-tool': s.tool, onclick: () => tool(s.tool), html: `<span aria-hidden="true">${TOOLS[s.tool].icon}</span> ${TOOLS[s.tool].name}` }));
    /* after an answer the question steps aside, so the screen stays short */
    if (c) { say.innerHTML = '<b>' + esc(c.t) + '</b>'; }
    const src = $('details', {}, $('summary', {}, 'Sources'), $('ul', {}, ...C.sources.map(x => $('li', {}, x.url ? $('a', { href: x.url, rel: 'noreferrer', target: '_blank' }, x.name) : x.name))));
    [...main.children].forEach(e => e !== host && e.remove()); if (!host.isConnected) main.append(host); host.before(top); main.append(say, body, row, ...(at + 1 === C.screens.length || !at ? [src] : []));
    if (s.mine) INQ.draw(host, { kind: 'mine', groups: own[at], alt: 'Your numbers' }); else if (!c || c.pic || moved !== true) show(host, c?.pic ? { ...s.pic, frames: null, ...c.pic } : s.pic);
    if (moved) { say.focus({ preventScroll: true }); scrollTo(0, 0); }
  }
  addEventListener('keydown', e => { if (document.querySelector('dialog[open]') || e.metaKey || e.ctrlKey || e.altKey || e.target.matches?.('input')) return; const n = +e.key; if (n) main.querySelector(`[data-pick="${n - 1}"]`)?.click(); else if (e.key === 'ArrowRight') main.querySelector('[data-go]')?.click(); else if (e.key === 'ArrowLeft') { if (picked != null) { picked = null; paint(true); } else if (at) go(at - 1); } else if (e.key === 'Escape') location.href = opt.home || 'index.html'; });
  paint(); INQ.at = () => [at, picked];
};
})();
