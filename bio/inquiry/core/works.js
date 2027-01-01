/* What works for me: a small fair test on one person. Off until the student turns it on. Lives in localStorage "inq1".works only.
   Each pair is two questions of like difficulty from one case. A coin decides which one gets its second practice the same day ("soon")
   and which one two days later ("later"). Both are checked 7 days after their own second practice. Only the check counts. */
(() => {
const DAY = 864e5, GAP = 2, WAIT = 7, SLACK = 2, LOOKS = [10, 20, 30], LIMIT = .05;
const today = () => { const d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 6e4) / DAY); };
const get = () => { const w = INQ.mem.get().works; return w && Array.isArray(w.pairs) ? w : { on: false, pairs: [] }; }, put = f => INQ.mem.set(o => { const w = o.works && Array.isArray(o.works.pairs) ? o.works : { on: false, pairs: [] }; f(w); o.works = w; });
const both = p => p.items.every(i => i.stage === 3), fair = p => Math.abs(p.items[0].delay - p.items[1].delay) <= SLACK;
/* chance of a split at least this uneven if the two ways were equal */
const chance = (a, b) => { const n = a + b, k = Math.max(a, b); if (!n) return 1; let c = 1, s = 0; for (let i = 0; i <= n; i++) { if (i >= k) s += c; c = c * (n - i) / (i + 1); } return Math.min(1, 2 * s / 2 ** n); };
const judge = pairs => {
  const ready = pairs.filter(p => both(p) && fair(p)).sort((a, b) => a.end - b.end), way = (p, w) => p.items.find(i => i.way === w).ok; let out = { say: 'wait', have: ready.length, need: LOOKS[0] };
  for (const n of LOOKS) { if (ready.length < n) { if (out.say !== 'wait') out.need = n; break; } const u = ready.slice(0, n), later = u.filter(p => way(p, 'later')).length, soon = u.filter(p => way(p, 'soon')).length, a = u.filter(p => way(p, 'later') && !way(p, 'soon')).length, b = u.filter(p => way(p, 'soon') && !way(p, 'later')).length;
    out = { say: chance(a, b) <= LIMIT ? (a > b ? 'later' : 'soon') : n === LOOKS.at(-1) ? 'same' : 'unsure', n, later, soon, have: ready.length, need: null }; if (out.say !== 'unsure') break; }
  return out;
};
INQ.works = {
  today, judge, chance, on: () => get().on, set: on => put(w => { w.on = !!on; }), wipe: () => INQ.mem.set(o => { delete o.works; }), pairs: () => get().pairs,
  /* two = [{q,choices,answer},{q,choices,answer}]; the site may add its own pairs this way */
  add(id, two, coin = Math.random() < .5) { if (get().on) put(w => { if (!w.pairs.some(p => p.id === id)) w.pairs.push({ id, items: two.map((x, i) => ({ q: x.q, choices: x.choices, answer: x.answer, way: (i === 0) === coin ? 'later' : 'soon', stage: 0, due: today() })) }); }); },
  finished(c) { (c.recall || []).forEach((two, i) => this.add(c.id + '-' + i, two)); },
  due(day = today()) { return get().pairs.flatMap((p, a) => p.items.map((it, b) => ({ a, b, ...it }))).filter(i => i.stage < 3 && i.due <= day).sort((x, y) => x.stage - y.stage); },
  answer(a, b, ok, day = today()) { put(w => { const p = w.pairs[a], i = p.items[b]; if (i.stage === 0) { i.stage = 1; i.due = day + (i.way === 'later' ? GAP : 0); i.first = day; } else if (i.stage === 1) { i.stage = 2; i.last = day; i.due = day + WAIT; } else if (i.stage === 2) { i.stage = 3; i.ok = !!ok; i.delay = day - i.last; p.end = Math.max(p.end || 0, day); } }); },
  result: () => judge(get().pairs)
};
})();
