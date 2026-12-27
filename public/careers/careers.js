// Careers page: change words here and the page rebuilds itself.
// Pay, outlook and education come from the Bureau of Labor Statistics (see Works Cited on the page).
(() => {
const GROUPS = ['Money and records', 'Customers and supply', 'People and rules', 'How the business runs'];
const JOBS = {
  ac: { name: 'Accountant or auditor', group: 0, does: 'Check that the records are right, and explain what the numbers mean.', pay: '$83,680', look: 'Up 5% by 2035',
    day: ['Compare a set of statements with the records behind them', 'Look into an entry that does not fit the pattern', 'Show a manager where money is being wasted'],
    here: 'Rule-based AI on February 11.', takes: 'A bachelor’s degree is the usual starting point, with no earlier experience expected.', search: 'staff accountant, audit associate, internal auditor',
    ask: 'Which entries should a person look at first, and how do we know the AI did not miss one?', now: 'Pick one receipt. Write a rule that would tell an AI which expense category it belongs in.' },
  fi: { name: 'Financial analyst', group: 0, does: 'Study companies and trends, then recommend where the money should go.', pay: '$103,570', look: 'Up 7% by 2035',
    day: ['Read a company’s financial statements and estimate its value', 'Compare a forecast with what really happened', 'Explain a recommendation, and what could prove it wrong'],
    here: 'Predictive AI on February 18.', takes: 'A bachelor’s degree is the usual starting point, with no earlier experience expected.', search: 'financial analyst, investment analyst, credit analyst',
    ask: 'Can I trace every number in this AI summary back to a filing?', now: 'Ask an AI for one fact about a public company. Then find it in the company’s annual report.' },
  mk: { name: 'Market research analyst', group: 1, does: 'Learn what customers want, and whether the marketing is working.', pay: '$78,760', look: 'Up 7% by 2035',
    day: ['Write survey questions that do not push people toward an answer', 'Sort hundreds of comments into a few clear themes', 'Tell a team which campaign worked, and how you know'],
    here: 'Natural language processing on March 4.', takes: 'A bachelor’s degree is the usual starting point, with no earlier experience expected.', search: 'market research analyst, consumer insights analyst, marketing analyst',
    ask: 'Is this AI-written customer insight based on real customers?', now: 'Read ten reviews of one product. Name the main theme before you ask an AI for it.' },
  lo: { name: 'Logistician', group: 1, does: 'Move products from supplier to customer, and plan for what comes next.', pay: '$82,320', look: 'Up 18% by 2035',
    day: ['Forecast how much of a product people will need', 'Find another route when a shipment is late', 'Work with suppliers to cut cost or time'],
    here: 'Computer vision on February 25.', takes: 'A bachelor’s degree is the usual starting point, with no earlier experience expected.', search: 'logistics analyst, supply chain analyst, demand planner',
    ask: 'What happens to our plan on the day the forecast is wrong?', now: 'Look around a store. Where could a camera spot a problem before a person does?' },
  hr: { name: 'Human resources specialist', group: 2, does: 'Find the right people, and help them get a good start.', pay: '$75,940', look: 'Up 6% by 2035',
    day: ['Ask a manager what a new hire really needs to do', 'Interview applicants and check references', 'Welcome a new group of employees on their first day'],
    here: 'People and process change on April 15.', takes: 'A bachelor’s degree is the usual starting point, with no earlier experience expected.', search: 'HR specialist, recruiter, talent acquisition coordinator',
    ask: 'Would we be comfortable telling an applicant how this tool was used?', now: 'Find a job ad. What might an AI screening tool miss about a good applicant?' },
  co: { name: 'Compliance officer', group: 2, does: 'Know the rules, and help people follow them before something goes wrong.', pay: '$80,730', look: 'Up 4% by 2035',
    day: ['Read a new regulation and work out what it changes', 'Turn a long policy into steps people can follow', 'Look into a possible violation'],
    here: 'AI governance, ethics and risk on April 22.', takes: 'A bachelor’s degree is the usual starting point, with no earlier experience expected.', search: 'compliance analyst, risk analyst, privacy analyst',
    ask: 'Who is responsible when an AI tool gets this wrong?', now: 'Open the privacy policy of an app you use. Does it say how your data is used for AI?' },
  ma: { name: 'Management analyst', group: 3, does: 'Study how an organization works, then recommend a better way.', pay: '$101,860', look: 'Up 10% by 2035',
    day: ['Watch how a task gets done, and note where it stalls', 'Compare options, costs and risks', 'Present a recommendation, and defend it'],
    here: 'Connecting an AI idea to a business goal on January 21, then your project all semester.', takes: 'A bachelor’s degree, and often a few years of related work first.', search: 'business analyst, consulting analyst, process improvement analyst',
    ask: 'Is AI the right fix, or is the process itself the problem?', now: 'Name one task that wastes time every week. Would you fix the steps or add a tool?' },
  sy: { name: 'Computer systems analyst', group: 3, does: 'Match technology to what an organization needs, and help people use it.', pay: '$105,850', look: 'Up 8% by 2035',
    day: ['Ask managers what a system has to do', 'Weigh what an upgrade costs against what it saves', 'Test a new setup before everyone depends on it'],
    here: 'Data for AI on January 28, then autonomous AI on March 18.', takes: 'A bachelor’s degree is the usual starting point, with no earlier experience expected.', search: 'systems analyst, business systems analyst, IT analyst',
    ask: 'How will this tool connect to the systems and data we already have?', now: 'Pick an app you use at school or work. List the other systems it has to share data with.' }
};
// Summaries are in our own words. Titles are from the time of each article.
const PEOPLE = [
  ['An audit internship in college', 'Janine Korovesis', 'Vice President of Finance, OpenAI', 'Built a career by going after the challenging work.', 2024, 'https://www.ey.com/en_us/alumni/janine-korovesis-ey-alumni-spotlight'],
  ['Copy editing', 'Christine Benz', 'Director of Personal Finance, Morningstar', 'Edited fund reports, then wanted to do the research and write them.', 2016, 'https://investmentnews.com/industry-news/archive/morningstars-benz-my-journey-from-copy-editor-to-fund-analyst-65456'],
  ['A chemical engineering degree', 'Jodi Koehler', 'Founder, Integrated Innovation & Insights', 'Found that insights matter most when a team acts on them.', 2026, 'https://greenbook.org/insights/market-research-insights-careers/where-technical-acumen-meets-consumer-empathy-the-whole-brain-journey-of-jodi-koehler'],
  ['A geology degree', 'Heidi Roop', 'Logistics Manager, e2open', 'Enjoys unpredictable days and the problem-solving they take.', 2024, 'https://www.e2open.com/blog/employee-spotlight-heidi-roop'],
  ['Software development', 'Kathleen Hogan', 'Chief People Officer, Microsoft', 'Came to HR from other fields, and is still learning.', 2024, 'https://www.shrm.org/executive-network/insights/people-strategy/chro-connection-kathleen-hogan'],
  ['A literature degree', 'Simon McDougall', 'Chief Compliance Officer, ZoomInfo', 'Became an accountant next, then moved into privacy.', 2024, 'https://review.brunswickgroup.com/article/zoominfo-chief-compliance-officer/'],
  ['Philosophy', 'Eliza Spinna', 'Senior Business Analyst, McKinsey', 'Says AI tools depend on the people who use them.', 2026, 'https://www.mckinsey.com/about-us/new-at-mckinsey-blog/from-philosophy-to-ai-how-eliza-spinna-helps-mckinsey-build-new-ways-of-working'],
  ['Nursing', 'Ellen Pollack', 'Chief Information Officer, UCLA Health', 'Took an interest in project work, then oversaw the rollout of electronic health records.', 2022, 'https://www.beckershospitalreview.com/healthcare-information-technology/from-rn-to-cio-ucla-health-s-ellen-pollack-takes-unique-path-to-health-it-exec/']
];
// Each answer gives 3 points to one career and 1 to another. Every career is a 3-point answer four times.
const N = 'var(--main)', G = 'var(--accent)', W = '#fff';
const line = (d, c = N, w = 9) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none"/>`;
const box = (x, y, w, h, c = N) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const dot = (x, y, r, c = N) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const QUIZ = [
  ['An AI tool hands you an answer that looks perfect. What do you do?', box(30, 20, 130, 156) + line('M52 56H138M52 84H138M52 112H112', W) + dot(172, 136, 40, G) + line('M154 136L168 150L192 122', W, 10),
    ['Check the numbers myself', 'ac', 'fi'], ['Ask who gets hurt if it is wrong', 'co', 'hr'], ['See what real customers think', 'mk', 'ma'], ['Find out how it got there', 'sy', 'ac']],
  ['You have one hour to help a small business. Where do you start?', box(36, 74, 168, 102) + `<path d="M24 74L44 28H196L216 74Z" fill="${G}"/>` + box(58, 98, 52, 44, W) + box(136, 98, 40, 78, W),
    ['Watch how the work gets done', 'ma', 'lo'], ['Talk with the employees', 'hr', 'ma'], ['Look at where the money goes', 'fi', 'ac'], ['Find out what keeps running out', 'lo', 'sy']],
  ['Which would you rather untangle?', line('M20 98C70 10 100 186 128 98S70 40 96 128S200 170 220 98', N, 11) + dot(20, 98, 14, G) + dot(220, 98, 14, G),
    ['A total that does not add up', 'ac', 'co'], ['A shipment that never arrived', 'lo', 'sy'], ['Two people who cannot agree', 'hr', 'co'], ['A program nobody can figure out', 'sy', 'ma']],
  ['Pick a question to spend an afternoon on.', dot(120, 98, 78) + line('M120 98V48M120 98L156 118', W, 10) + dot(120, 98, 9, W) + line('M120 8V20M120 176V188M30 98H42M198 98H210', G),
    ['Is this company worth its price?', 'fi', 'ma'], ['Why do people love that brand?', 'mk', 'hr'], ['Is this allowed?', 'co', 'ac'], ['Could this take half as long?', 'ma', 'lo']],
  ['Your team launches something new next week. Which job do you want?', `<path d="M36 80L150 30V150L36 116Z" fill="${N}"/>` + box(58, 116, 30, 56, G) + line('M172 62L204 44M176 92H214M172 122L204 140', G),
    ['Get everything there on time', 'lo', 'fi'], ['Write what customers will read', 'mk', 'hr'], ['Read the rules before we start', 'co', 'fi'], ['Make sure the pieces connect', 'sy', 'lo']],
  ['A company wants AI to screen job applicants. What do you ask first?', [0, 1, 2].map(i => dot(46 + i * 74, 62, 22, i == 1 ? G : N) + `<path d="M${16 + i * 74} 150a30 44 0 0 1 60 0Z" fill="${i == 1 ? G : N}"/>`).join('') + line('M16 176H224', N, 7),
    ['Is it fair to the applicants?', 'hr', 'co'], ['Does it follow the law?', 'co', 'mk'], ['What does it cost, and save?', 'fi', 'ma'], ['What problem does it solve?', 'ma', 'sy']],
  ['What would make you proudest?', `<path d="M66 24H174V84a54 54 0 0 1-108 0Z" fill="${N}"/>` + line('M66 42H34V62a34 34 0 0 0 36 34M174 42H206V62a34 34 0 0 1-36 34', N) + box(110, 134, 20, 26, G) + box(76, 158, 88, 18, G),
    ['People trust my numbers', 'ac', 'fi'], ['Someone got a job they love', 'hr', 'mk'], ['A big bet paid off', 'fi', 'mk'], ['The whole place runs better', 'sy', 'lo']],
  ['Choose a mystery to solve.', dot(100, 82, 62) + dot(100, 82, 44, W) + line('M146 128L204 184', N, 20) + line('M76 100V84M100 100V58M124 100V72', G, 12),
    ['Where did the money go?', 'ac', 'co'], ['Why did sales jump on Tuesday?', 'mk', 'ac'], ['What will people need next month?', 'lo', 'mk'], ['Why has nobody fixed this?', 'ma', 'sy']]
];

const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

// ---------- Find your fit ----------
let picks = [];
function ask(focus) {
  const at = picks.length, [q, art, ...answers] = QUIZ[at];
  $('scene').innerHTML = `<svg viewBox="0 0 240 196">${art}</svg>`;
  $('step').textContent = `Question ${at + 1} of ${QUIZ.length}`;
  $('q').textContent = q;
  $('opts').replaceChildren(...answers.map(([words], i) => el('button', { type: 'button', textContent: words, onclick: () => { picks.push(i); picks.length < QUIZ.length ? ask(true) : finish(); } })));
  $('prev').disabled = !at;
  for (const e of [$('q'), $('opts'), $('scene').firstChild]) { e.classList.remove('pop'); void e.getBoundingClientRect(); e.classList.add('pop'); }
  if (focus) $('q').focus({ preventScroll: true });
}
function finish() {
  const score = Object.fromEntries(Object.keys(JOBS).map(k => [k, 0])), why = {};
  picks.forEach((p, n) => { const [words, a, b] = QUIZ[n][p + 2]; score[a] += 3; score[b] += 1; (why[a] ||= []).push(words); });
  const [first, ...rest] = Object.keys(JOBS).sort((a, b) => score[b] - score[a]);
  $('r1').textContent = JOBS[first].name;
  $('r1d').textContent = JOBS[first].does;
  $('why').replaceChildren(...why[first].map(w => el('li', { textContent: w })));
  $('r1b').onclick = () => show(first, true);
  $('more').replaceChildren(...rest.slice(0, 2).map(k => el('button', { type: 'button', onclick: () => show(k, true) }, el('b', { textContent: JOBS[k].name }), el('span', { textContent: JOBS[k].does }))));
  $('fit').hidden = true; $('result').hidden = false;
  show(first);
  $('r1').focus({ preventScroll: true });
  if ($('result').getBoundingClientRect().top < 70) $('result').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
}
$('prev').onclick = () => { picks.pop(); ask(true); };
$('again').onclick = () => { picks = []; $('result').hidden = true; $('fit').hidden = false; ask(true); };

// ---------- Eight careers ----------
const tabs = {};
$('groups').append(...GROUPS.map((g, n) => el('div', {}, el('h3', { textContent: g }), el('div', { className: 'set' },
  ...Object.keys(JOBS).filter(k => JOBS[k].group === n).map(k => tabs[k] = el('button', { type: 'button', textContent: JOBS[k].name, onclick: () => show(k, innerWidth <= 900) }))))));
const p = (text, className = '') => el('p', { textContent: text, className });
const part = (title, ...kids) => el('div', {}, el('h4', { textContent: title }), ...kids);
function show(k, go) {
  const j = JOBS[k];
  for (const t in tabs) tabs[t].setAttribute('aria-pressed', t === k);
  const box = part('Try this today', p(j.now)); box.className = 'do';
  $('job').replaceChildren(
    el('div', {}, el('h3', { className: 'name', textContent: j.name }), p(j.does, 'lead'),
      part('A day could include', el('ul', {}, ...j.day.map(t => el('li', { textContent: t })))), part('Where it comes up in this class', p(j.here)), part('What it usually takes', p(j.takes)), part('Search for these job titles', p(j.search))),
    el('div', { className: 'side' }, part('Median pay', p(j.pay, 'big')), part('Outlook', p(j.look, 'big')), part('An AI question you might face', p(j.ask)), box));
  if (go) $('job').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
}

// ---------- People ----------
$('people').append(...PEOPLE.map(([start, who, title, note, year, url]) => el('div', {},
  el('div', { className: 'from' }, el('span', { textContent: 'Started with' }), el('b', { textContent: start })),
  el('div', { className: 'to' }, el('b', { textContent: who }), el('span', { textContent: title }), p(note), el('a', { href: url, textContent: `Read more, ${year}`, ariaLabel: `Read more about ${who}, ${year}` })))));

show('ac');
ask();
})();
