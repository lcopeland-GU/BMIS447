// Interactive pieces for BMIS 447. Everything runs in the browser and nothing is saved.
const $ = (root, sel) => root.querySelector(sel);
const money = n => '$' + Math.round(n).toLocaleString('en-US');

// ---------- Tab menus: only one open at a time; close on a choice, a click elsewhere or Escape ----------
const closeMenus = keep => document.querySelectorAll('.menu[open]').forEach(m => { if (m !== keep) m.open = false; });
document.addEventListener('click', e => closeMenus(e.target.closest('.menu a') ? null : e.target.closest('.menu')));
document.addEventListener('keydown', e => {
  const m = e.key === 'Escape' && document.querySelector('.menu[open]');
  if (m) { m.open = false; m.querySelector('summary').focus(); }
});

// ---------- Next class: shows the first class whose date (in Spokane) has not passed ----------
// To open a class, change its last cell from Coming soon to a link. This box picks it up.
document.querySelectorAll('[data-next]').forEach(box => {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const row = [...document.querySelectorAll('tr[data-date]')].find(r => r.dataset.date >= today);
  const put = (k, v) => { $(box, `[data-${k}]`).textContent = v; };
  if (!row) {
    put('when', 'Done'); put('time', 'Spring 2027'); put('topic', 'This semester has ended'); put('obj', 'Thank you for a great class.'); put('mat', '');
    return;
  }
  row.classList.add('next');
  if (row.dataset.time) put('time', row.dataset.time);
  put('when', row.cells[1].textContent); put('topic', row.cells[2].textContent); put('obj', row.cells[3].textContent);
  const link = row.querySelector('a');
  put('mat', link || row.dataset.time ? '' : 'Class materials: coming soon');
  if (link) { const a = link.cloneNode(); a.textContent = 'Open class materials'; $(box, '[data-mat]').append(a); }
});

// ---------- Next-word demo ----------
const RULES = [
  'you can ask for a refund before your trip starts',
  'you can ask for a refund within 30 days of purchase',
  'you cannot ask for a refund after your trip ends',
  'you can ask for a receipt after your trip ends',
  'you can ask for help after your trip ends',
  'you can change your ticket before your trip starts',
  'you can change your seat within 24 hours of purchase'
];
const FOLLOWS = {};
RULES.forEach(r => {
  const w = ['', ...r.split(' '), '.'];
  for (let i = 2; i < w.length; i++) {
    const key = w[i - 2] + ' ' + w[i - 1];
    (FOLLOWS[key] ??= {})[w[i]] = (FOLLOWS[key][w[i]] || 0) + 1;
  }
});
function options(words, chance) {
  const key = (words.at(-2) || '') + ' ' + words.at(-1);
  const list = Object.entries(FOLLOWS[key] || {}).map(([w, n]) => [w, n ** (1 / chance)]);
  const sum = list.reduce((a, x) => a + x[1], 0);
  return list.map(([w, n]) => [w, n / sum]).sort((a, b) => b[1] - a[1]);
}
function pick(list) {
  let r = Math.random();
  for (const [w, p] of list) if ((r -= p) <= 0) return w;
  return list[0][0];
}
function finish(words, chance) {
  words = [...words];
  while (words.at(-1) !== '.') words.push(pick(options(words, chance)));
  return words;
}
const sentence = words => words.filter(w => w !== '.').join(' ');
document.querySelectorAll('[data-demo=words]').forEach(el => {
  el.innerHTML = `<h3>Build a sentence one word at a time</h3>
  <p>This tiny model has read seven made-up airline rules. It only knows which words tend to follow which. Pick a word, or let it choose.</p>
  <div class="two"><div>
    <p class="say" aria-live="polite"></p><p data-v></p>
    <div class="row"><button class="go" data-a="next">Add a word</button><button data-a="end">Finish the sentence</button><button data-a="reset">Reset</button></div>
    <label>How much chance to allow<input type="range" min="0.3" max="3" step="0.1" value="1" data-t></label>
    <div style="display:flex;justify-content:space-between"><span>Safest word</span><span>Take chances</span></div>
  </div><div><p><b>Likely next words</b></p><div data-c></div>
    <div class="row"><button data-a="many">Write 100 sentences</button></div><div data-m aria-live="polite"></div>
  </div></div><details><summary>See the seven rules it read</summary><ul>${RULES.map(r => `<li>Y${r.slice(1)}.</li>`).join('')}</ul></details>`;
  let words = ['you'];
  const chance = () => +$(el, '[data-t]').value;
  const show = () => {
    const done = words.at(-1) === '.', s = sentence(words);
    $(el, '.say').textContent = s[0].toUpperCase() + s.slice(1) + (done ? '.' : ' …');
    $(el, '[data-v]').textContent = !done ? '' : RULES.includes(s) ? 'This one matches a real rule.'
      : /^you can ask for a refund after your trip ends$/.test(s) ? 'This is false. The rules say you cannot. The model joined pieces of true sentences and it sounds just as sure.'
      : 'No rule says this. The model joined pieces of true sentences, and it sounds just as sure.';
    $(el, '[data-c]').innerHTML = done ? '<p>The sentence is finished. Reset to try again.</p>'
      : options(words, chance()).map(([w, p]) => `<button class="cand" data-w="${w}"><span>${w}</span><span><i style="width:${p * 100}%"></i></span><span>${Math.round(p * 100)}%</span></button>`).join('');
    el.querySelectorAll('[data-a=next],[data-a=end]').forEach(b => b.disabled = done);
  };
  el.addEventListener('input', show);
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.w) words.push(b.dataset.w);
    if (b.dataset.a === 'next') words.push(pick(options(words, chance())));
    if (b.dataset.a === 'end') words = finish(words, chance());
    if (b.dataset.a === 'reset') { words = ['you']; $(el, '[data-t]').value = 1; $(el, '[data-m]').innerHTML = ''; }
    if (b.dataset.a === 'many') {
      let ok = 0;
      for (let i = 0; i < 100; i++) if (RULES.includes(sentence(finish(['you'], chance())))) ok++;
      $(el, '[data-m]').innerHTML = `<div class="stack2"><span style="width:${ok}%"></span><span style="width:${100 - ok}%"></span></div><p><b>${ok}</b> match a real rule. <b>${100 - ok}</b> do not.</p>`;
    }
    show();
  });
  show();
});

// ---------- Threshold demo: 200 made-up invoices, the same ones every time ----------
let seed = 447;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const bell = (mid, spread) => Math.min(99, Math.max(1, Math.round(mid + spread * (rand() + rand() + rand() - 1.5))));
const INVOICES = Array.from({ length: 200 }, (_, i) => i < 24 ? { bad: true, score: bell(68, 38) } : { bad: false, score: bell(33, 40) });
document.querySelectorAll('[data-demo=flags]').forEach(el => {
  el.innerHTML = `<h3>Where should the alarm go off?</h3>
  <p>An AI tool scores 200 invoices for fraud risk. Navy dots are the 24 that really are fraud, and grey dots are honest. Filled dots get stopped. Move the line and see who that is.</p>
  <svg class="dots" viewBox="0 0 800 180" role="img" aria-label="200 invoices arranged by risk score from 0 to 100"></svg>
  <div style="display:flex;justify-content:space-between;margin-bottom:14px"><span>Low risk score</span><span>High risk score</span></div>
  <label>Flag any invoice scoring <span data-s></span> or more<input type="range" min="1" max="100" data-t></label>
  <div class="nums"><p><span class="big" data-hit></span><br>frauds caught</p><p><span class="big" data-miss></span><br>frauds missed</p><p><span class="big" data-false></span><br>honest invoices held up</p></div>
  <div class="two" style="margin-top:20px"><label>Cost to review one flagged invoice ($)<input type="number" min="0" max="100000" data-rc></label><label>Cost of one missed fraud ($)<input type="number" min="0" max="1000000" data-mc></label></div>
  <p style="margin-top:20px">Total cost at this setting: <b data-cost></b></p>
  <div class="row"><button class="go" data-a="best">Find the cheapest setting</button><button data-a="reset">Reset</button></div>`;
  const f = k => $(el, `[data-${k}]`), num = k => Math.max(0, +f(k).value || 0);
  const count = t => {
    const flagged = INVOICES.filter(x => x.score >= t), hit = flagged.filter(x => x.bad).length;
    return { hit, miss: 24 - hit, wrong: flagged.length - hit, cost: flagged.length * num('rc') + (24 - hit) * num('mc') };
  };
  const show = () => {
    const t = +f('t').value, c = count(t), high = {};
    f('s').textContent = t; f('hit').textContent = c.hit; f('miss').textContent = c.miss; f('false').textContent = c.wrong; f('cost').textContent = money(c.cost);
    $(el, 'svg').innerHTML = [...INVOICES].sort((a, b) => a.bad - b.bad).map(x => {
      const b = Math.floor(x.score / 2), y = 172 - 11 * (high[b] = (high[b] || 0) + 1);
      return `<circle cx="${b * 16 + 8}" cy="${y + 8}" r="4.5" stroke-width="1.5" stroke="${x.bad ? '#14284b' : '#98a2b0'}" fill="${x.score < t ? '#fff' : x.bad ? '#14284b' : '#98a2b0'}"/>`;
    }).join('') + `<path d="M0 177H800" stroke="#545c69"/><path d="M${t * 8} 0V177" stroke="#14213a" stroke-width="3"/>`;
  };
  const reset = () => { f('t').value = 50; f('rc').value = 25; f('mc').value = 900; show(); };
  el.addEventListener('input', show);
  el.addEventListener('click', e => {
    const a = e.target.dataset.a;
    if (a === 'reset') reset();
    if (a === 'best') { let best = 1; for (let t = 1; t <= 100; t++) if (count(t).cost < count(best).cost) best = t; f('t').value = best; show(); }
  });
  reset();
});

// ---------- Who should do this task? ----------
const ASK = [['harm', 'If the output is wrong, how bad is it?', 'Easy to fix', 'Serious harm'], ['check', 'How easily can a person check it?', 'At a glance', 'Very hard'], ['data', 'How sensitive is the information?', 'Public', 'Private'], ['people', "Does it decide something about a person's life or work?", 'Not at all', 'Directly']];
const TASKS = { 'Draft a job ad': [2, 1, 1, 2], 'Rank job applicants': [5, 4, 4, 5], 'Sort customer emails': [2, 2, 3, 1], 'Summarize a contract': [4, 4, 4, 2] };
document.querySelectorAll('[data-demo=fit]').forEach(el => {
  el.innerHTML = `<h3>Who should do this task?</h3><p>Start from an example or set your own. Then argue with the answer.</p>
  <div class="row">${Object.keys(TASKS).map(t => `<button data-task="${t}">${t}</button>`).join('')}</div>
  <div class="two"><div>${ASK.map(([k, q, lo, hi]) => `<label style="margin-bottom:14px">${q}<input type="range" min="1" max="5" data-k="${k}"><span style="display:flex;justify-content:space-between;font-weight:400"><span>${lo}</span><span>${hi}</span></span></label>`).join('')}</div>
  <div aria-live="polite"><p class="big" data-r></p><p data-w style="margin-top:12px"></p><ul data-l></ul><p>This is a simple scoring rule made for class, not a policy. What does it leave out?</p></div></div>
  <div class="row"><button data-a="reset">Reset</button></div>`;
  const ins = [...el.querySelectorAll('[data-k]')];
  const show = () => {
    const [harm, check, data, people] = ins.map(i => +i.value), why = [];
    if (harm >= 4) why.push('A mistake here would be costly, so someone has to own the result.');
    if (check >= 4) why.push('Errors would be hard to spot, so a quick review may not catch them.');
    if (data >= 4) why.push('Check which tools are approved for private information before you paste anything in.');
    if (people >= 4) why.push('It affects a person directly. They may deserve an explanation and a way to appeal.');
    const level = people >= 4 && harm >= 4 ? 2 : harm >= 4 || check >= 4 || data >= 4 || people >= 3 || harm + check >= 6 ? 1 : 0;
    $(el, '[data-r]').textContent = ['AI does it, a person spot-checks', 'AI drafts, a person approves', 'A person decides'][level];
    $(el, '[data-w]').textContent = ['Mistakes are small and easy to see.', 'AI can save time, but nothing goes out until someone has checked it.', 'AI might gather information, but the judgment stays with someone accountable.'][level];
    $(el, '[data-l]').innerHTML = why.map(w => `<li>${w}</li>`).join('');
    el.querySelectorAll('[data-task]').forEach(b => b.setAttribute('aria-pressed', TASKS[b.dataset.task].every((v, i) => v === +ins[i].value)));
  };
  const set = v => { ins.forEach((i, n) => i.value = v[n]); show(); };
  el.addEventListener('input', show);
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (b) set(TASKS[b.dataset.task] || TASKS['Draft a job ad']); });
  set(TASKS['Draft a job ad']);
});

// ---------- Resume line ----------
document.querySelectorAll('[data-demo=resume]').forEach(el => {
  const F = [['did', 'What did you do?', 'Tested an AI workflow for sorting customer emails'], ['how', 'How did you check it?', 'compared 100 results against human answers'], ['so', 'What came of it?', 'recommended where a person should stay in the loop']];
  el.innerHTML = `<h3>Turn your project into one resume line</h3><p>The example is made up. Replace it with what you really did.</p><div class="two"><div>${F.map(([k, q]) => `<label style="margin-bottom:14px">${q}<input type="text" maxlength="120" id="resume-${k}"></label>`).join('')}</div><div><p class="say" aria-live="polite"></p><p>Could you explain each part in an interview? If not, change it.</p><div class="row"><button class="go" data-a="copy">Copy</button><button data-a="reset">Reset</button></div></div></div>`;
  const ins = [...el.querySelectorAll('input')];
  const show = () => { const v = ins.map(i => i.value.trim().replace(/[.,;]+$/, '')).filter(Boolean); $(el, '.say').textContent = v.length > 2 ? `${v[0]}, ${v[1]}, and ${v[2]}.` : v.length ? v.join(' and ') + '.' : 'Your line will show up here.'; };
  const reset = () => { ins.forEach((x, i) => x.value = F[i][2]); show(); };
  el.addEventListener('input', show);
  el.addEventListener('click', async e => {
    if (e.target.dataset.a === 'reset') reset();
    if (e.target.dataset.a === 'copy') { try { await navigator.clipboard.writeText($(el, '.say').textContent); e.target.textContent = 'Copied'; } catch { e.target.textContent = 'Select and copy the text'; } setTimeout(() => e.target.textContent = 'Copy', 2000); }
  });
  reset();
});
