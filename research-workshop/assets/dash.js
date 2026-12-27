// Course dashboard for the CAIR Research Workshop. Same design system as the Advanced AI dashboard.
(function () {
  var root = document.getElementById('app');
  var BASE = root.dataset.base || '';
  var N = 11;
  var APPLY = 'https://forms.gle/t59EU2VyGS5zZrJK8';
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  // Add a date here when a session is scheduled: { 2: 'YYYY-MM-DD' }. Sessions are weekly on Monday mornings, with breaks.
  var LECTURE_DATES = { 1: '2026-12-28' };
  // Current lecture: the first one that is undated or dated today or later.
  // Set current_lecture in _config.yml above 0 to override.
  var CURRENT = (function () {
    var set = parseInt(root.dataset.current, 10);
    if (set > 0) return Math.min(N, set);
    var d = new Date(), n = 1;
    var today = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    while (n < N && LECTURE_DATES[n] && LECTURE_DATES[n] < today) n++;
    return n;
  })();
  var GITHUB = root.dataset.github || '#';
  var TEACHING = BASE.replace(/\/[^\/]*$/, '/') || '/';

  var TV = { topic: 'outline', hands: 'default', review: 'secondary', submit: 'destructive' };
  var TL = { topic: 'Lecture', hands: 'Hands-on', review: 'Review', submit: 'Submission' };
  // Each lecture: [title, unit index, badges [[label, type]], description, [prepare bullets]]
  var UNITS = ['Foundations', 'Finding the problem', 'Checkpoint', 'From research to a story', 'Writing the paper', 'Submission'];
  var L = [
    ['What to Expect from this Course, How to Think Like a Researcher', 0, [['Course overview', 'topic']], 'What the series covers, how it runs, and how to think like a researcher.', ['Arrive on time: the door closes at the start time', 'Bring something to take notes']],
    ['How to Read a Paper', 0, [], 'A method for reading research papers efficiently.', ['Bring a paper from your field of interest']],
    ['How to Do a Comprehensive Literature Survey in the Age of LLMs', 1, [], 'Surveying the literature thoroughly, with LLMs as a tool.', []],
    ['How to Find Research Gaps', 1, [], 'Finding gaps worth working on.', []],
    ['How to Formulate a Compelling Problem Statement', 1, [], 'Writing a compelling problem statement, and the common mistakes.', []],
    ['Review and Hands-on Writing', 2, [['Hands-on writing', 'hands'], ['Review', 'review']], 'Review of lectures 1 to 5, with hands-on writing.', ['Bring your problem statement draft']],
    ['From Research to a Story · Part 1', 3, [], 'Think of the story first, before writing. Decide what to keep in a paper and what to omit.', []],
    ['From Research to a Story · Part 2', 3, [['Hands-on', 'hands']], 'Continues lecture 7: shaping your own research into a story.', []],
    ['Writing the Paper · Part 1', 4, [], 'The introduction and contributions, then the conclusion, abstract and title.', []],
    ['Writing the Paper · Part 2', 4, [['Hands-on', 'hands']], 'Continues lecture 9: the introduction, contributions, conclusion, abstract and title.', []],
    ['Hands-on Wrap-up and Paper Submission', 5, [['Paper submission', 'submit'], ['Hands-on', 'hands']], 'Final wrap-up and submission of your paper.', []]
  ];
  // Per-lecture materials. Paste links here; anything left out shows "Not posted yet".
  // Files in this repo: BASE + '/assets/lecture-01/file.docx' (write spaces as %20). slidesInfo and notesInfo are the lines under those cards.
  // interactive: a browser version of the lecture; its card shows only when set.
  // Example: 1: { slides: 'https://...', notes: 'https://...', papers: [['Title', 'https://...', 'Authors, year']] }
  var MATERIALS = {
    1: {
      slides: BASE + '/assets/lecture-01/Lecture%2001%20Slides.pptx', slidesInfo: 'PowerPoint',
      notes: BASE + '/assets/lecture-01/Lecture%2001%20Headnote.docx', notesInfo: 'Headnote · Word document',
      interactive: BASE + '/assets/lecture-01/Lecture%2001%20Interactive.html',
      papers: []
    }
  };
  var TERMS = [
    ['Co-authorship requirement', 'Any resulting paper must include 1 to 2 CAIR personnel.', 'Authorship'],
    ['Supervisor consent', 'If you are currently working under a supervisor, you must provide an email confirming your supervisor’s consent upon acceptance to the workshop.', 'On acceptance'],
    ['Strict punctuality and attendance', 'You must attend all sessions on time. No delays will be tolerated, and the door will close strictly at the start time.', 'Every session'],
    ['Missing a class without a valid reason', 'Missing even one class without a valid reason results in permanent blacklisting from future CAIR classes.', 'Blacklisting'],
    ['Missing a class with a valid reason', 'Missing a class with a valid reason still results in removal from the current batch. You can still apply to future batches.', 'Removal']
  ];
  var SHADES = ['#7fa58d', '#7a96b8', '#9a8fbb', '#d2ac6b', '#c993a4', '#7db0b0'];

  var PAGES = { home: ['home', 'Home'], info: ['terms', 'Terms'], lectures: ['lectures', 'Lectures'] };
  var ALIAS = { overview: 'home', schedule: 'lectures', terms: 'info' };
  var ICON = {
    home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline>',
    info: '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line>',
    lectures: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>'
  };
  var icon = function (k) { return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ICON[k] + '</svg>'; };

  var SIDE_KEY = 'rw-sidebar';
  var state = { page: 'home', lec: null, sidebar: true, drawer: false, lecList: true };
  try { if (localStorage.getItem(SIDE_KEY) === '0') state.sidebar = false; } catch (e) { }

  var isMobile = function () { return window.matchMedia('(max-width: 899px)').matches; };
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var clamp = function (n) { return Math.min(N, Math.max(1, n)); };
  var badge = function (t, v) { return '<span class="bd bd-' + v + '">' + esc(t) + '</span>'; };
  var link = function (path) { return BASE + '/' + path + '/'; };
  var status = function (n) {
    var d = LECTURE_DATES[n] && LECTURE_DATES[n].split('-');
    return d ? [+d[2] + ' ' + MONTHS[+d[1] - 1] + ', ' + d[0], 'outline'] : n < CURRENT ? ['Done', 'secondary'] : n === CURRENT ? ['Next', 'default'] : ['Upcoming', 'outline'];
  };
  var goBtn = function (page, label) { return '<button class="reset" data-act="go:' + page + '"><span>' + label + '</span><span class="arr">→</span></button>'; };

  function go(page, lec) {
    state.page = page; state.lec = lec || null; state.drawer = false;
    var h = lec ? '#/lecture/' + lec : '#/' + PAGES[page][0];
    if (location.hash !== h) history.pushState(null, '', h);
    render(); window.scrollTo(0, 0);
  }
  function parseHash() {
    var m = location.hash.match(/^#\/lecture\/(\d+)$/);
    if (m) { state.page = 'lecture'; state.lec = clamp(parseInt(m[1], 10)); return; }
    m = location.hash.match(/^#\/([\w-]+)/);
    var k = m ? (ALIAS[m[1]] || m[1]) : 'home';
    state.page = PAGES[k] ? k : 'home'; state.lec = null;
  }

  function sidebar() {
    var navKey = state.page === 'lecture' ? 'lectures' : state.page;
    var nav = ['home', 'info', 'lectures'].map(function (k) {
      return '<button class="reset nav-item' + (navKey === k ? ' on' : '') + '" data-act="go:' + k + '">' + icon(k) + '<span>' + PAGES[k][1] + '</span></button>';
    }).join('');
    var lecs = state.lecList ? L.map(function (l, i) {
      var n = i + 1;
      return '<button class="reset lec-item' + (state.lec === n ? ' on' : '') + (n < CURRENT ? ' past' : '') + (n === CURRENT ? ' cur' : '') + '" data-act="lec:' + n + '"><span class="n">' + pad(n) + '</span><span class="h">' + esc(l[0]) + '</span><span class="dot"></span></button>';
    }).join('') : '';
    return '<aside class="side' + (state.drawer ? ' open' : '') + (state.sidebar ? '' : ' hidden') + '" id="side">' +
      '<button class="reset brand" data-act="go:home"><span class="logo">RW</span><span class="stack g2" style="min-width:0"><span class="t1">Research Workshop</span><span class="t2">11 lectures · CAIR</span></span></button>' +
      '<div class="stack g2"><div class="sec-label">Workshop</div>' + nav + '</div>' +
      '<div class="stack g2"><button class="reset sec-label sec-toggle" data-act="toggleLecs"><span>Lectures</span><span class="chev" style="transform:' + (state.lecList ? 'rotate(180deg)' : 'none') + '">⌄</span></button>' + lecs + '</div>' +
      '<div class="stack g2"><div class="sec-label">Resources</div><a class="link-item" href="' + APPLY + '"><span>Apply</span><span class="arr">↗</span></a><a class="link-item" href="' + link('syllabus') + '"><span>Syllabus</span></a></div>' +
      '<div class="who" style="cursor:default"><span class="avatar">CAIR</span><span class="stack g2" style="min-width:0"><span class="n1">CAIR</span><span class="n2">Centre for AI and Robotics</span></span></div>' +
      '</aside>';
  }
  function header() {
    var crumb = state.page === 'lecture' ? 'Lecture ' + pad(state.lec) : PAGES[state.page][1];
    var title = state.sidebar ? 'Close sidebar' : 'Open sidebar';
    return '<header class="top"><div class="crumbs">' +
      '<button class="reset icon-btn" data-act="toggleSide" title="' + title + '" aria-label="' + title + '" aria-expanded="' + (isMobile() ? state.drawer : state.sidebar) + '" aria-controls="side"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line></svg></button>' +
      '<span class="vr"></span><a href="' + TEACHING + '">Teaching</a><span class="sep">/</span>' +
      '<button class="reset" data-act="go:home" style="white-space:nowrap">Research Workshop</button><span class="sep">/</span><span class="here">' + crumb + '</span></div>' +
      '<a class="btn btn-dark" href="' + GITHUB + '">GitHub</a></header>';
  }

  function heroArt() {
    var k = function (t) { return '<span class="c-k">' + t + '</span>'; };
    var f = function (t) { return '<span class="c-f">' + t + '</span>'; };
    var cm = function (t) { return '<span class="c-c">' + t + '</span>'; };
    var lines = [
      cm('% idea → paper'),
      k('\\title') + '{' + f('Your Research Story') + '}',
      k('\\begin') + '{abstract}',
      '  problem, gap, contribution.',
      k('\\end') + '{abstract}',
      k('\\section') + '{Introduction}'
    ];
    var chips = [['Read', 'c1'], ['Survey', 'c2'], ['Gap', 'c3'], ['Story', 'c4'], ['Intro', 'c5'], ['Abstract', 'c6'], ['Submit', 'c7'], ['↦', 'c8']];
    return '<div class="hero-art" aria-hidden="true"><div class="code-win"><div class="code-bar"><i></i><i></i><i></i><span>paper.tex</span></div><pre class="code-body">' +
      lines.map(function (l, i) { return '<span class="cl"><b>' + (i + 1) + '</b>' + l + '</span>'; }).join('') + '</pre></div>' +
      chips.map(function (c) { return '<span class="chipx ' + c[1] + '">' + c[0] + '</span>'; }).join('') + '</div>';
  }

  function unitChart() {
    var counts = UNITS.map(function (u, i) { return L.filter(function (l) { return l[1] === i; }).length; });
    var segs = UNITS.map(function (u, i) { return '<i title="' + esc(u) + ' · ' + counts[i] + '" style="flex:' + counts[i] + ';background:' + SHADES[i] + '"></i>'; }).join('');
    var rows = UNITS.map(function (u, i) {
      return '<div class="ch-row"><span class="ch-nm"><i style="background:' + SHADES[i] + '"></i>' + esc(u) + '</span><span class="ch-bar"><b style="width:' + (counts[i] / 3 * 100) + '%;background:' + SHADES[i] + '"></b></span><span class="ch-mk">' + counts[i] + '</span></div>';
    }).join('');
    return '<div class="card ch-card"><div class="ch-head"><span class="k">Lectures per unit</span><span class="mono" style="font-size:12px;color:#71717a">' + N + ' lectures</span></div><div class="ch-stack" role="img" aria-label="Lectures per unit">' + segs + '</div><div class="ch-rows">' + rows + '</div></div>';
  }

  function home() {
    var c = CURRENT, h = L[c - 1];
    var upcoming = L.slice(c - 1, c + 3).map(function (l, i) {
      var n = c + i, now = n === c, last = n === Math.min(N, c + 3);
      var tags = l[2].map(function (it) { return badge(it[0], TV[it[1]]); }).join('');
      return '<button class="reset tl-item' + (now ? ' now' : '') + (last ? ' last' : '') + '" data-act="lec:' + n + '"><span class="tl-dot"></span>' +
        '<span class="stack g4" style="min-width:0"><span class="tl-top"><span class="mono tl-n">L' + pad(n) + '</span><span class="tl-t">' + esc(l[0]) + '</span>' + (now ? '<span class="tag-now">' + status(n)[0] + '</span>' : '') + '</span>' +
        (tags ? '<span class="badges">' + tags + '</span>' : '') + '</span></button>';
    }).join('');
    var res = [
      ['FORM', 'Apply', 'Application form · no fee, seats are limited', APPLY, true],
      ['TERMS', 'Terms and conditions', 'Co-authorship, consent and attendance', '#go:info'],
      ['LIST', 'Syllabus', 'How the lectures build on each other', 'syllabus'],
      ['GIT', 'GitHub repository', 'Workshop source and files', GITHUB, true]
    ].map(function (r) {
      if (/^#go:/.test(r[3])) return '<button class="reset mat" data-act="go:' + r[3].slice(4) + '"><span class="tag">' + r[0] + '</span><span class="stack g2" style="flex:1;min-width:0;text-align:left"><span class="t">' + esc(r[1]) + '</span><span class="s">' + esc(r[2]) + '</span></span><span class="go">→</span></button>';
      var ext = !!r[4];
      return '<a class="mat" href="' + esc(ext ? r[3] : link(r[3])) + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '><span class="tag">' + r[0] + '</span><span class="stack g2" style="flex:1;min-width:0"><span class="t">' + esc(r[1]) + '</span><span class="s">' + esc(r[2]) + '</span></span><span class="go">' + (ext ? '↗' : '→') + '</span></a>';
    }).join('');
    return '<div class="stack g40">' +
      '<section class="hero">' + heroArt() + '<div class="hero-in"><span class="pill"><i></i>CAIR · Hands-on workshop series</span><h1>From Research Idea to Paper Submission</h1>' +
      '<p>An intensive 11-lecture, hands-on series by the Centre for Artificial Intelligence and Robotics (CAIR). It takes you from initial research ideation to paper submission, and teaches transferable skills that stay valuable across your research career. There is no fee, and seats are limited.</p>' +
      '<div class="row wrap g8"><a class="btn btn-dark btn-lg noul" href="' + APPLY + '" target="_blank" rel="noopener">Apply now <span style="opacity:.6">↗</span></a><button class="reset btn btn-out btn-lg" data-act="go:lectures">View lectures</button></div></div>' +
      '<div class="hero-stats"><div><span class="k">Progress</span><span class="big">' + pad(c) + '<span class="of"> / ' + N + '</span></span><span class="bar"><i style="width:' + (c / N * 100) + '%"></i></span></div>' +
      '<div><span class="k">Up next</span><span class="big">Lecture ' + pad(c) + '</span><span class="k" style="font-weight:400">' + esc(UNITS[h[1]]) + '</span></div>' +
      '<div><span class="k">Starts</span><span class="big">28 Dec</span><span class="k" style="font-weight:400">Monday mornings, weekly</span></div>' +
      '<div><span class="k">Fee</span><span class="big">None</span><span class="k" style="font-weight:400">Seats are limited</span></div></div></section>' +

      '<section class="stack g16"><h2 class="h2">General information</h2><div class="grid2">' +
      '<div class="card person-card"><span class="k">Organised by</span><div class="row g16" style="gap:14px"><span class="av" style="width:44px;height:44px;font-size:12px">CAIR</span><span class="stack g3" style="min-width:0"><span style="font-size:15px;font-weight:600;line-height:1.3">Centre for Artificial Intelligence and Robotics</span><span class="muted" style="font-size:13px;line-height:1.4">Workshop series for researchers</span></span></div>' +
      '<div class="row wrap g8" style="margin-top:auto"><a class="btn btn-dark noul" href="' + APPLY + '" target="_blank" rel="noopener">Apply here</a><button class="reset btn btn-out" data-act="go:info">Read the terms</button></div></div>' +
      '<div class="card person-card"><span class="k">Outcome</span><div class="row" style="gap:14px"><span class="book">PDF</span><span class="stack g3" style="min-width:0"><span style="font-size:15px;font-weight:600;line-height:1.3">A paper ready for submission</span><span class="muted" style="font-size:13px">Any resulting paper includes 1 to 2 CAIR personnel as co-authors</span></span></div>' +
      '<div class="row wrap g8" style="margin-top:auto"><span class="btn" style="background:#f4f4f5;color:#3f3f46;font-weight:400">Attend every session, on time</span></div></div></div>' +
      '<div class="card hid"><div class="between" style="padding:14px 20px;border-bottom:1px solid #e4e4e7"><span style="font-size:14px;font-weight:600">Key sessions</span><span class="mono muted" style="font-size:12px">' + N + ' lectures · 6 units</span></div>' +
      '<div class="dates"><button class="reset" data-act="lec:1"><span class="k">Start</span><span class="big">Lecture 01</span><span class="k" style="font-weight:400">28 December · Monday morning</span></button>' +
      '<button class="reset" data-act="lec:6"><span class="k">Checkpoint</span><span class="big">Lecture 06</span><span class="k" style="font-weight:400">Review and hands-on writing</span></button>' +
      '<button class="reset" data-act="lec:11"><span class="k">Submission</span><span class="big">Lecture 11</span><span class="k" style="font-weight:400">Hands-on wrap-up and paper submission</span></button></div></div>' +
      '</section>' +

      '<div class="grid2 w"><section class="stack g16" style="min-width:0"><div class="between" style="align-items:baseline"><h2 class="h2">Upcoming lectures</h2><button class="reset link-more" data-act="go:lectures">All ' + N + ' →</button></div><div class="card tl-card"><div class="tl">' + upcoming + '</div></div></section>' +
      '<section class="stack g16" style="min-width:0"><div class="between" style="align-items:baseline"><h2 class="h2">Curriculum</h2><button class="reset link-more" data-act="go:lectures">Full schedule →</button></div>' + unitChart() + '</section></div>' +
      '<section class="stack g16"><div class="between" style="align-items:baseline"><h2 class="h2">Resources</h2><span class="muted" style="font-size:13px">Apply, terms and links</span></div><div class="mats wrapt">' + res + '</div></section></div>';
  }

  function info() {
    var rows = TERMS.map(function (t, i) {
      return '<div class="item-row">' + badge(t[2], i > 2 ? 'destructive' : 'outline') + '<div class="stack g3" style="min-width:0"><span class="t">' + (i + 1) + '. ' + esc(t[0]) + '</span><span class="d">' + esc(t[1]) + '</span></div></div>';
    }).join('');
    return '<div class="stack g32"><div class="stack g8"><h1 class="h1">Terms and conditions</h1><p class="sub">Please read these carefully before you apply.</p></div>' +
      '<div class="card hid">' + rows + '</div>' +
      '<div class="row wrap g8"><a class="btn btn-dark btn-lg noul" href="' + APPLY + '" target="_blank" rel="noopener">Apply now <span style="opacity:.6">↗</span></a></div></div>';
  }

  function lectures() {
    var rows = L.map(function (l, i) {
      var n = i + 1, st = status(n);
      return '<div class="trow cols-lec clickable" style="' + (n === CURRENT ? 'background:#fafafa' : '') + '" data-act="lec:' + n + '"><span class="num">' + pad(n) + '</span><span style="font-weight:500">' + esc(l[0]) + '</span>' +
        '<div class="badges">' + l[2].map(function (it) { return badge(it[0], TV[it[1]]); }).join('') + '</div><span class="jstart">' + badge(st[0], st[1]) + '</span></div>';
    }).join('');
    return '<div class="stack g24"><div class="stack g8"><h1 class="h1">Lectures</h1><p class="sub">' + N + ' lectures, weekly on Monday mornings from 28 December, with breaks during exams and university holidays. Click one to open its page.</p></div>' +
      '<div class="card sx"><div style="min-width:600px"><div class="thead cols-lec"><span>#</span><span>Topic</span><span>Activities</span><span>Status</span></div>' + rows + '</div></div></div>';
  }

  function lecture() {
    var n = state.lec, l = L[n - 1], st = status(n);
    var m = MATERIALS[n] || {}, papers = m.papers || [];
    var mat = function (tag, t, url, sub) {
      return '<a class="mat' + (url ? '" href="' + esc(url) + '" target="_blank" rel="noopener"' : ' off"') + '><span class="tag">' + tag + '</span><span class="stack g2" style="flex:1;min-width:0"><span class="t">' + esc(t) + '</span><span class="s">' + esc(url ? sub || 'Open' : 'Not posted yet') + '</span></span><span class="go">' + (url ? '↗' : '') + '</span></a>';
    };
    var posted = [m.slides, m.notes, m.interactive].concat(papers.map(function (p) { return p[1]; })).filter(Boolean).length;
    var paperCards = papers.length ? papers.map(function (p) { return mat('PDF', p[0], p[1], p[2]); }).join('') : mat('PDF', 'Papers');
    var prep = l[4].length ? l[4] : ['Arrive on time: the door closes at the start time'];
    return '<div class="stack g32"><div class="stack g12"><button class="reset back" data-act="go:lectures">← All lectures</button>' +
      '<div class="row g10"><span class="eyebrow">Lecture ' + pad(n) + ' of ' + N + '</span>' + badge(st[0], st[1]) + '</div><h1 class="h1">' + esc(l[0]) + '</h1><p class="sub">Unit ' + (l[1] + 1) + ' of ' + UNITS.length + ' · ' + esc(UNITS[l[1]]) + '</p></div>' +
      '<section class="stack g12"><h2 class="h2">In this lecture</h2><div class="card hid"><div class="item-row">' + badge(TL[l[2].length ? l[2][0][1] : 'topic'], TV[l[2].length ? l[2][0][1] : 'topic']) + '<div class="stack g3" style="min-width:0"><span class="t">' + esc(l[0]) + '</span><span class="d">' + esc(l[3]) + '</span></div></div></div></section>' +
      '<section class="stack g12"><div class="between" style="align-items:baseline"><h2 class="h2">Materials</h2><span class="muted" style="font-size:13px">' + (posted ? posted + ' posted' : 'Nothing posted yet') + '</span></div><div class="mats">' + mat('PPT', 'Slides', m.slides, m.slidesInfo) + mat('TXT', 'Notes', m.notes, m.notesInfo) + (m.interactive ? mat('WEB', 'Interactive lecture', m.interactive, 'Opens in the browser') : '') + paperCards + '</div></section>' +
      '<section class="stack g12"><h2 class="h2">Prepare</h2><ul class="bullets">' + prep.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul></section>' +
      '<div class="pn"><button class="reset" style="opacity:' + (n > 1 ? 1 : .35) + '" data-act="lec:' + clamp(n - 1) + '"><span class="l1">← Previous</span><span class="l2">' + (n > 1 ? pad(n - 1) + ' · ' + esc(L[n - 2][0]) : 'Start') + '</span></button>' +
      '<button class="reset r" style="opacity:' + (n < N ? 1 : .35) + '" data-act="lec:' + clamp(n + 1) + '"><span class="l1">Next →</span><span class="l2">' + (n < N ? pad(n + 1) + ' · ' + esc(L[n][0]) : 'End') + '</span></button></div></div>';
  }

  var VIEW = { home: home, info: info, lectures: lectures, lecture: lecture };

  function render() {
    document.body.style.overflow = state.drawer ? 'hidden' : '';
    root.innerHTML = '<div class="shell"><div class="scrim' + (state.drawer ? ' on' : '') + '" data-act="closeDrawer"></div>' + sidebar() +
      '<div class="frame">' + header() + '<main>' + VIEW[state.page]() + '</main>' +
      '<footer class="foot"><div><span>Research Workshop · CAIR · United International University</span></div></footer></div></div>';
    document.title = (state.page === 'lecture' ? 'Lecture ' + pad(state.lec) : PAGES[state.page][1]) + ' | Research Workshop';
  }

  root.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var a = el.getAttribute('data-act'), i = a.indexOf(':'), k = i < 0 ? a : a.slice(0, i), v = i < 0 ? '' : a.slice(i + 1);
    if (k === 'go') go(v);
    else if (k === 'lec') go('lecture', clamp(parseInt(v, 10)));
    else if (k === 'toggleSide') {
      if (isMobile()) state.drawer = !state.drawer;
      else { state.sidebar = !state.sidebar; try { localStorage.setItem(SIDE_KEY, state.sidebar ? '1' : '0'); } catch (x) { } }
      render();
    }
    else if (k === 'closeDrawer') { state.drawer = false; render(); }
    else if (k === 'toggleLecs') { state.lecList = !state.lecList; render(); }
  });
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && state.drawer) { state.drawer = false; render(); } });
  window.addEventListener('resize', function () { if (state.drawer && !isMobile()) { state.drawer = false; render(); } });
  window.addEventListener('popstate', function () { parseHash(); render(); });
  parseHash();
  render();
})();
