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

// ---------- Careers: pay and outlook from the U.S. Bureau of Labor Statistics, read December 2026 ----------
const JOBS = [
  ['Accountant or auditor', 83680, 5, 'Accounting', 'Check that financial records are accurate, find risks and explain what the numbers mean.', 'Which entries should a person look at first, and how do we prove the AI did not miss one?'],
  ['Financial analyst', 103570, 7, 'Finance', 'Study companies and trends, judge value and recommend where money should go.', 'Can I trace every number in this AI summary back to a filing?'],
  ['Market research analyst', 78760, 7, 'Marketing', 'Learn what customers want, measure what works and present the findings.', 'Is this AI-written customer insight based on real customers?'],
  ['Logistician', 82320, 18, 'Operations', 'Move products from supplier to customer, and forecast supply and demand.', 'What happens to our plan on the day the forecast is wrong?'],
  ['Human resources specialist', 75940, 6, 'HR', 'Recruit, interview and place people, and help new hires get started.', 'Would we be comfortable telling an applicant how this tool was used?'],
  ['Compliance officer', 80730, 4, 'Law', 'Track laws and rules, train people and look into possible violations.', 'Who is responsible when an AI tool gets this wrong?'],
  ['Management analyst', 101860, 10, 'Consulting', 'Study how an organization works, then recommend a better way.', 'Is AI the right fix, or is the process itself the problem?'],
  ['Computer systems analyst', 105850, 8, 'Technology', 'Match technology to what the organization needs, weigh costs and help people use it.', 'How will this tool connect to the systems and data we already have?']
];
const QUIZ = [
  ['Which would you rather untangle?', ['A total that does not add up', [0, 1]], ['A shipment that never arrived', [3, 6]], ['A team that is not getting along', [4, 6]], ['A tool nobody can figure out', [7, 2]]],
  ['Pick a question to spend an afternoon on.', ['Is this company worth its price?', [1, 0]], ['Why do people choose that brand?', [2, 4]], ['Is this allowed?', [5, 0]], ['Could this take half as long?', [3, 6, 7]]],
  ['In a group project, you usually', ['Check the details', [0, 5]], ['Talk to people', [4, 2]], ['Plan the steps', [3, 7]], ['Pull the story together', [6, 1]]],
  ['A new AI tool shows up at work. Your first thought is', ['What are the risks?', [5, 0]], ['How would people react?', [4, 2]], ['What does it connect to?', [7, 3]], ['What is it worth to us?', [1, 6]]],
  ['What would make you proud?', ['People trust my work', [0, 5]], ['Someone got the right job', [4]], ['The whole system runs better', [7, 3, 6]], ['A big bet paid off', [1, 2]]]
];
document.querySelectorAll('[data-demo=jobs]').forEach(el => {
  el.innerHTML = `<div>${JOBS.map((j, i) => `<button data-j="${i}">${j[0]}</button>`).join('')}</div><div aria-live="polite" id="job-detail"></div>`;
  const show = i => {
    const [name, pay, grow, area, does, ask] = JOBS[i];
    $(el, '#job-detail').innerHTML = `<h3 style="margin-top:0;font-size:28px">${name}</h3><p>Closest class module: ${area}</p><div class="nums" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-bottom:22px"><p><span class="big">${money(pay)}</span><br>median pay, May 2025</p><p><span class="big">${grow}%</span><br>projected job growth, 2025 to 2035</p></div><p><b>The work.</b> ${does}</p><p><b>An AI question you might face.</b> ${ask}</p>`;
    el.querySelectorAll('[data-j]').forEach((b, n) => b.setAttribute('aria-pressed', n === i));
  };
  el.addEventListener('click', e => { if (e.target.dataset.j) show(+e.target.dataset.j); });
  document.addEventListener('show-job', e => { show(e.detail); el.scrollIntoView({ block: 'center' }); });
  show(0);
});
document.querySelectorAll('[data-demo=quiz]').forEach(el => {
  let picks = [];
  const show = () => {
    if (picks.length < QUIZ.length) {
      const [q, ...a] = QUIZ[picks.length];
      el.innerHTML = `<p>Question ${picks.length + 1} of ${QUIZ.length}</p><h3>${q}</h3><div class="row">${a.map((x, i) => `<button data-p="${i}">${x[0]}</button>`).join('')}</div><div class="row"><button data-a="back" ${picks.length ? '' : 'disabled'}>Back</button></div>`;
      return;
    }
    const score = JOBS.map(() => 0);
    picks.forEach((p, q) => QUIZ[q][p + 1][1].forEach((j, rank) => score[j] += rank ? 1 : 2));
    const top = score.map((s, i) => [s, i]).sort((a, b) => b[0] - a[0]).slice(0, 3).map(x => x[1]);
    el.innerHTML = `<p>You might like</p><p class="big">${JOBS[top[0]][0]}</p><p style="margin-top:14px">Also worth a look:</p><div class="row">${top.map((j, n) => `<button ${n ? '' : 'class="go"'} data-see="${j}">${n ? JOBS[j][0] : 'See this job'}</button>`).join('')}</div><div class="row"><button data-a="back">Back</button><button data-a="reset">Start over</button></div>`;
  };
  el.addEventListener('click', e => {
    const d = e.target.dataset;
    if (d.see) return document.dispatchEvent(new CustomEvent('show-job', { detail: +d.see }));
    if (d.p) picks.push(+d.p); else if (d.a === 'back') picks.pop(); else if (d.a === 'reset') picks = []; else return;
    show();
  });
  show();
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
