// Course dashboard. Vanilla port of the "Advanced AI Course v6" design.
(function () {
  var root = document.getElementById('app');
  var BASE = root.dataset.base || '';
  // Lecture dates (YYYY-MM-DD). A lecture without a date is one week after the one before it.
  // No classes on 5 or 12 December; the course resumes with lecture 4 on 19 December.
  var LECTURE_DATES = {
    1: '2026-11-14',
    2: '2026-11-21',
    3: '2026-11-28',
    4: '2026-12-19',
    5: '2026-12-26',
    6: '2027-01-02',
    7: '2027-01-09'
  };
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var ymd = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  function lectureDate(n) {
    if (LECTURE_DATES[n]) return LECTURE_DATES[n];
    var p = lectureDate(n - 1).split('-'), d = new Date(+p[0], +p[1] - 1, +p[2] + 7);
    return ymd(d);
  }
  // current_lecture in _config.yml overrides the date-based lecture when set above 0.
  var CURRENT = (function () {
    var set = parseInt(root.dataset.current, 10);
    if (set > 0) return Math.min(14, set);
    var today = ymd(new Date()), n = 1;
    // Continue the next scheduled lecture, keeping it current throughout its class date.
    while (n < 14 && lectureDate(n) < today) n++;
    return n;
  })();
  var GITHUB = root.dataset.github || '#';
  var TEACHING = BASE.replace(/\/[^\/]*$/, '/') || '/';

  var TV = { due: 'default', exam: 'destructive', project: 'outline', survey: 'outline', review: 'secondary', log: 'secondary', admin: 'secondary' };
  var L = [
    ['First class', [['Level survey', 'admin'], ['Course overview', 'admin'], ['Project & survey overview', 'admin']]],
    ['GAN', [['Project selection', 'project']]],
    ['GAN', [['Survey on AI research from BD', 'survey']]],
    ['Attention', [['Due · GAN review', 'due']]],
    ['Vision Transformer + Diffusion', [['GAN review', 'review'], ['Define problem statement', 'project']]],
    ['Diffusion + LLM + RAG', [['Finalize problem statement', 'project'], ['Class log review', 'log']]],
    ['Midterm', [['Midterm exam', 'exam'], ['Due · BD survey', 'due']]],
    ['Diffusion', [['Transformer review', 'review'], ['BD survey presentation', 'survey']]],
    ['RAG', [['Due · Diffusion (TBC)', 'due'], ['Project progress review', 'project']]],
    ['RAG', [['Diffusion review', 'review']]],
    ['LLM + RAG', [['Due · RAG', 'due']]],
    ['Review', [['LLM review', 'review'], ['RAG review', 'review'], ['Due · Project', 'due']]],
    ['Review', [['Class log review', 'log']]],
    ['Final', [['Final exam', 'exam']]]
  ];
  var TOPICS = [['GAN', 2, 5], ['Attention & Transformers', 4, 8], ['Diffusion & distillation', 5, 10], ['Retrieval-augmented generation', 6, 12], ['Large language models', 11, 12]];
  // Lecture title to its TOPICS indexes; a lecture can span several units.
  var UNITS_OF = { GAN: [0], Attention: [1], 'Vision Transformer + Diffusion': [1, 2], 'Diffusion + LLM + RAG': [2, 4, 3], Diffusion: [2], RAG: [3], 'LLM + RAG': [4] };
  function unitLabel(us) {
    return (us.length > 1 ? 'Units ' : 'Unit ') + us.map(function (u) { return u + 1; }).join(' and ') + ' of 5 · ' + us.map(function (u) { return TOPICS[u][0]; }).join(', ');
  }
  var PARTS = [
    ['Class log', 25, 'One entry per class', ['2 marks per class for 12 classes, plus 1 (2 × 12 + 1)', 'Record what you learned, what to do and what to ask', 'Reviewed in lectures 6 and 13']],
    ['Project', 25, 'Proposal 5 · Problem statement 10 · Implementation 10', ['Problem statement: what is the problem, and how will it be solved?', 'Ground it in 20–30 papers from venues like CVPR and EMNLP, 2025–2026', 'Based on class topics; prefer well-cited work or strong institutions', 'Ideas outside the syllabus are welcome', 'Selection L02 · Definition L05 · Final L06 · Progress L09 · Submit L12']],
    ['Paper survey', 10, 'Your own 15-minute video survey', ['Cover recent, impactful work in your field', 'Class presentation must be a video', 'Starts in week 4; week pairings 4+5, 5+6, 7+8, 9+10, 11+12']],
    ['Other team review', 10, 'Two reviews, 5 + 5', ['30-minute video', 'Starts around week 5 (TBC)']],
    ['BD AI research survey', 5, 'AI research groups in Bangladesh', ['Part 1: AI research groups in Bangladesh, their mentors and where they publish', 'Part 2: Bangladeshi researchers in the top 50 AI labs worldwide', 'Part 3: how the researchers in Part 2 connect to the groups in Part 1', 'Part 4: self-evaluation against the researchers you found']],
    ['Midterm', 10, 'Lecture 7 · based on papers', ['Based on papers, including the paper your project selected']],
    ['Final', 15, 'Lecture 14 · based on other projects', ['Based on other teams’ projects', 'Report swap']]
  ];
  var WHEN = ['Every class', 'L02 – L12', 'From week 4', 'From week 5 (TBC)', 'Due L07', 'L07', 'L14'];
  var AGENDA = [
    ['Survey / exam', 'Level detection', '30–40 min'], ['Lecture plan', '', '—'], ['Course overview', '', '20 min'],
    ['Break', '', '10 min'], ['Review of survey', '', '5 min'], ['Project & paper survey overview', '', '15 min'],
    ['How to read a paper', 'S. Keshav (2007) · ACM SIGCOMM Computer Communication Review', '—', 'https://dl.acm.org/doi/epdf/10.1145/1273445.1273458'], ['Code evaluation criteria', 'Debug and modify', '—']
  ];
  var SURVEY_FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSdmGdJ_abwAW4lD142tdgEu7rGFBT3WT0U_kNnd8hG4NE6iiw/viewform?usp=sharing&ouid=105444061250487076997';
  var TL = { topic: 'Lecture', due: 'Due', review: 'Review', project: 'Project', survey: 'BD survey', exam: 'Exam', log: 'Class log', admin: 'Overview', code: 'Code', reading: 'Reading' };
  // Optional full "In this lecture" list for a lecture, in teaching order. Replaces the generated list.
  // Each item: [title, description, type (a TL key), link or '', extra links [[label, url], ...], topic list [...]]
  // A link of 'notebook:<topic>' points to that topic's first released notebook.
  var LECTURE_PLAN = {
    2: [
      ['Code evaluation criteria', 'How code is assessed: you debug the code and change it, and show that you can do both.', 'code', ''],
      ['GAN code example', 'UDL 15.1 · GAN toy example. Open the student notebook in Colab and complete the TODO cells.', 'code', 'notebook:GAN'],
      ['GAN', 'Book: Understanding Deep Learning, sections 15.1 and 15.2.', 'topic', ''],
      ['Project selection', 'Pick a project area grounded in class topics. Ideas beyond the syllabus are welcome.', 'project', ''],
      ['How to read a paper', 'Worked through on two papers: the Transformer paper and the original GAN paper.', 'reading', '', [
        ['Attention Is All You Need (Vaswani et al., 2017)', 'https://arxiv.org/abs/1706.03762'],
        ['Generative Adversarial Nets (Goodfellow et al., 2014)', 'https://arxiv.org/abs/1406.2661']
      ]]
    ],
    3: [
      ['GAN', 'Book: Understanding Deep Learning, chapter 15.', 'topic', '', [], [
        '15.1 Discrimination as a signal',
        '15.2 Improving stability',
        '15.3 Progressive growing, minibatch discrimination, and truncation',
        '15.4 Conditional generation',
        '15.5 Image translation',
        '15.6 StyleGAN'
      ]],
      ['Survey on AI research from BD', 'Find the researchers in Bangladesh doing the best AI work, what they work on and where they publish. Due on 17 December 2026.', 'survey', 'page:bd-top50']
    ],
    5: [
      ['Vision Transformer', 'Readings on the course reading list.', 'topic', ''],
      ['Diffusion', 'Readings on the course reading list.', 'topic', ''],
      ['GAN review', '', 'review', ''],
      ['Define problem statement', 'What is the problem, and how will it be solved? Worth 10 project marks.', 'project', '']
    ]
  };
  var DESC = {
    'Project selection': 'Pick a project area grounded in class topics. Ideas beyond the syllabus are welcome.',
    'Survey on AI research from BD': 'Find the researchers in Bangladesh doing the best AI work, what they work on and where they publish.',
    'Due · GAN review': 'Submit your GAN review.',
    'Define problem statement': 'What is the problem, and how will it be solved? Worth 10 project marks.',
    'Finalize problem statement': 'Lock the problem statement before the midterm.',
    'Class log review': 'Bring your class log — 2 marks per class.',
    'Midterm exam': '10 marks. Based on papers, including your project’s selected paper.',
    'Due · BD survey': 'Survey on AI research from BD · 5 marks · due on 17 December 2026.',
    'BD survey presentation': 'Present your survey findings.',
    'Due · Diffusion (TBC)': 'Submission date to be confirmed.',
    'Project progress review': 'Implementation check-in. Implementation is worth 10 marks.',
    'Due · Project': 'Final project submission · 25 marks total.',
    'Final exam': '15 marks. Based on other teams’ projects, with a report swap.'
  };
  var MILESTONES = [[2, 'Project selection', 'Pick a project area grounded in class topics.'], [5, 'Define problem statement', 'What is the problem, and how will it be solved?'], [6, 'Finalize problem statement', 'Lock the problem statement before the midterm.'], [9, 'Progress review', 'Implementation check-in.'], [12, 'Final submission', 'Submit the project · 25 marks total.']];
  // Per-lecture materials. Paste links here: slides (PDF / Google Slides), notes, and papers [title, url].
  // Per-lecture files. book: [title, url, subtitle]; papers: [[title, url, subtitle], ...]
  // slidesTitle, slidesInfo: optional title and subtitle for the slides card.
  // topicCode: false hides the topic's notebooks on that lecture (the Code card then says it will be available).
  // books: [[title, url, subtitle], ...] several book entries; book holds a single one.
  // codeLinks: [[title, url, subtitle], ...] plain links to example code, such as a Drive folder of notebooks.
  var MATERIALS = {
    1: { slides: '', notes: '', papers: [] },
    2: {
      slides: '', notes: '',
      book: ['Understanding Deep Learning', 'https://udlbook.github.io/udlbook/', 'Chapter 15 · sections 15.1 and 15.2'],
      papers: [
        ['Transformer base paper', 'https://arxiv.org/abs/1706.03762', 'Attention Is All You Need · Vaswani et al., 2017'],
        ['GAN base paper', 'https://arxiv.org/abs/1406.2661', 'Generative Adversarial Nets · Goodfellow et al., 2014']
      ]
    },
    3: {
      slides: '', notes: '', topicCode: false,
      book: ['Understanding Deep Learning', 'https://udlbook.github.io/udlbook/', 'Chapter 15 · sections 15.1 to 15.6'],
      codeLinks: [
        ['GAN notebooks', 'https://drive.google.com/drive/folders/1F_SlUbzOmY5z9AU47mzOjuzTiMYHqq8E', 'Chapter 15 examples · Google Drive'],
        ['Attention & Transformers notebooks', 'https://drive.google.com/drive/folders/1Ow-yteuR-cTRpIUnlfBtZip5LmmSw6VE', 'Chapter 12 examples · Google Drive']
      ]
    },
    4: {
      slides: '', notes: '', topicCode: false,
      books: [
        ['Understanding Deep Learning', 'https://udlbook.github.io/udlbook/', 'Chapter 12 · Transformers · sections 12.1 to 12.10'],
        ['Understanding Deep Learning', 'https://udlbook.github.io/udlbook/', 'Chapter 18 · Diffusion models · sections 18.1 to 18.6']
      ],
      codeLinks: [
        ['Attention & Transformers notebooks', 'https://drive.google.com/drive/folders/1Ow-yteuR-cTRpIUnlfBtZip5LmmSw6VE', 'Chapter 12 examples · Google Drive'],
        ['Diffusion notebooks', 'https://drive.google.com/drive/folders/1HjwTQ1eQn9npra9QReuvg6btOz9Iiiqz', 'Chapter 18 examples · Google Drive']
      ]
    },
    5: {
      slides: 'https://drive.google.com/file/d/1sZSBaMzqglu3v1iuBBgOJhgMwGB3Ml1c/view?usp=sharing',
      slidesTitle: 'ViT class slides', slidesInfo: 'From Image Patches to Prediction · Google Drive',
      notes: '', topicCode: false,
      books: [
        ['Understanding Deep Learning', 'https://udlbook.github.io/udlbook/', 'Chapter 12 · Transformers · section 12.10'],
        ['Understanding Deep Learning', 'https://udlbook.github.io/udlbook/', 'Chapter 18 · Diffusion models · sections 18.1 to 18.6']
      ],
      papers: [
        ['Vision Transformer (ViT) paper', 'https://arxiv.org/abs/2010.11929', 'An Image is Worth 16x16 Words · Dosovitskiy et al., 2021']
      ],
      codeLinks: [
        ['Vision Transformer notebook', 'https://drive.google.com/file/d/1decE-l_H1W5F9-uGTh1n4jrP4slku04T/view?usp=sharing', 'Section 12.10.2 example · Google Drive'],
        ['Diffusion notebooks', 'https://drive.google.com/drive/folders/1HjwTQ1eQn9npra9QReuvg6btOz9Iiiqz?usp=sharing', 'Chapter 18 examples · Google Drive']
      ]
    },
    6: {
      slides: '', notes: '', topicCode: false,
      books: [
        ['Understanding Deep Learning', 'https://udlbook.github.io/udlbook/', 'Chapter 18 · Diffusion Models · sections 18.1–18.6'],
        ['Speech and Language Processing', 'https://web.stanford.edu/~jurafsky/slp3/ed3book_aug26.pdf', 'Chapter 1 · Introduction to Large Language Models'],
        ['Speech and Language Processing', 'https://web.stanford.edu/~jurafsky/slp3/ed3book_aug26.pdf', 'Chapter 11 · Retrieval-Augmented Generation (RAG) · section 11.4']
      ],
      readingMaterials: [
        ['Retrieval-Augmented Generation (RAG) Tutorial', 'https://mallahyari.github.io/rag-ebook/02_rag.html', 'Supplementary reading · How retrieval and generation work together']
      ],
      codeLinks: [
        ['Diffusion notebooks', 'https://drive.google.com/drive/folders/1HjwTQ1eQn9npra9QReuvg6btOz9Iiiqz', 'Chapter 18 examples · Google Drive'],
        ['LLM notebooks', 'https://drive.google.com/drive/folders/1b3VOVbFCRnjHpFiTNLpAT_FTTmVos8Hl?usp=sharing', 'Tokenization and decoding strategies · Google Drive'],
        ['RAG notebooks', 'https://drive.google.com/drive/folders/1y6ccr6MVoASr4mv3dys7R2h90ANpr9y-?usp=sharing', 'Retrieval-augmented generation examples · Google Drive']
      ]
    }
  };
  var booksOf = function (m) { return (m.book ? [m.book] : []).concat(m.books || []); };
  // Example code per topic, shown on every lecture of that topic. Keys match TOPICS names.
  // Notebooks stay in Google Drive; nothing is copied into this repo.
  // Each entry: [title, notebookDriveId, solutionDriveId, notebookOpen, solutionOpen]
  //   notebookDriveId / solutionDriveId: Drive file ids of the [TODO] and [Complete] notebooks
  //     (the part after /file/d/ in the link). A full URL also works.
  //   notebookOpen / solutionOpen: true once that file is released; the card then opens it in Colab.
  //     While false, the card shows a lock and has no link. The id is still in this public file,
  //     so keep unreleased files Restricted in Drive as well.
  // Lecture-only code can also go in MATERIALS[n].code with the same format.
  var TOPIC_CODE = {
    'GAN': [
      ['UDL 15.1 · GAN toy example', '1t1fSXpqIvr_PsV0ASCSpFv5JqajIt2ic', '1DYYSPOhrqJPrPkldQcpODFGm4F5N34IF', true, true]
    ],
    'Attention & Transformers': [
      ['UDL 12.1 · Self-attention', '1ueLQGKrum6PxOdvD16ntiOi_sixtT7iJ', '1kBKWuePBqco7QW07XsqwbwIvaWl98uhF', false, false],
      ['UDL 12.2 · Multihead self-attention', '17XPuopdOm3CyVeLIIixzyaVIINX-azSy', '1HV6QvW0P4Q393_BH5nGzqZpv1vJF5IOa', false, false]
    ],
    'Diffusion & distillation': [
      ['UDL 18.2 · 1D diffusion model', '12ag-YjwflmBrBH3A84GQQ6Ieh5obcBrK', '1WLu__Hsi_zD1786jK2QUG7diSDlVEqIe', false, false],
      ['Knowledge distillation', '1UgWxXLl4QNLEO7ngsTBi_xSblUAUfbVe', '1kW8yKM2b50JfQhjThyctf11180lFybZD', false, false]
    ],
    'Retrieval-augmented generation': [
      ['RAG from scratch', '1_12iau9cKC-7DyQPxtyiRQLW0oQL19Vo', '1d-Y-GCCLy-5gQDOiVOXumSbCb33jkd88', false, false]
    ],
    'Large language models': [
      ['UDL 12.3 · Tokenization', '1WTd7baYjAvu_epOOB1aKTUYTYoArd6Zc', '1LbjfHSiQFvAuFtOalIelBgLv_ON5K0oP', false, false],
      ['UDL 12.4 · Decoding strategies', '1DEOwx2ocWqFA0T5FUn37NafmiUSmAA66', '1SXKxRhA9sdJ6N6O38tkX4NX4cOEovzrc', false, false]
    ]
  };
  var LOCK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-label="Locked"><rect x="4" y="11" width="16" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg>';
  // Released files open in Colab; locked ones get no link.
  function driveUrl(id, open) { return !id || !open ? '' : /^https?:/.test(id) ? id : 'https://colab.research.google.com/drive/' + id; }
  function nbUrl(c) { return driveUrl(c[1], c[3]); }
  function solUrl(c) { return driveUrl(c[2], c[4]); }
  function chip(href, label, title, cls) {
    cls = 'pchip' + (cls ? ' ' + cls : '');
    return href ? '<a class="' + cls + '" href="' + esc(href) + '" target="_blank" rel="noopener" title="' + esc(title) + '">' + label + '</a>'
      : '<span class="' + cls + ' locked" title="Private">' + label + '</span>';
  }
  function codeChips(c) { return '<span class="row g6" style="min-width:0;max-width:100%">' + chip(nbUrl(c), c[3] ? esc(c[0]) : LOCK + 'Private', c[0]) + (c[2] ? chip(solUrl(c), (c[4] ? '' : LOCK) + 'Solution', 'Solution · ' + c[0], 'sol') : '') + '</span>'; }
  function codeFor(n) {
    var us = UNITS_OF[L[n - 1][0]] || [], m = MATERIALS[n] || {};
    return (m.topicCode !== false ? us : []).reduce(function (all, u) { return all.concat(TOPIC_CODE[TOPICS[u][0]] || []); }, []).concat(m.code || []);
  }
  // Paper survey list. status: 'available' | 'taken'
  var SURVEY_PAPERS = [
    ['Generative Adversarial Nets', 'Goodfellow et al.', 'GAN', 'NeurIPS 2014', 'https://arxiv.org/abs/1406.2661', 'available'],
    ['A Style-Based Generator Architecture for GANs', 'Karras et al.', 'GAN', 'CVPR 2019', 'https://arxiv.org/abs/1812.04948', 'available'],
    ['Unpaired Image-to-Image Translation (CycleGAN)', 'Zhu et al.', 'GAN', 'ICCV 2017', 'https://arxiv.org/abs/1703.10593', 'available'],
    ['Attention Is All You Need', 'Vaswani et al.', 'Transformers', 'NeurIPS 2017', 'https://arxiv.org/abs/1706.03762', 'available'],
    ['An Image is Worth 16x16 Words (ViT)', 'Dosovitskiy et al.', 'Transformers', 'ICLR 2021', 'https://arxiv.org/abs/2010.11929', 'available'],
    ['BERT: Pre-training of Deep Bidirectional Transformers', 'Devlin et al.', 'Transformers', 'NAACL 2019', 'https://arxiv.org/abs/1810.04805', 'available'],
    ['Denoising Diffusion Probabilistic Models', 'Ho et al.', 'Diffusion', 'NeurIPS 2020', 'https://arxiv.org/abs/2006.11239', 'available'],
    ['High-Resolution Image Synthesis with Latent Diffusion Models', 'Rombach et al.', 'Diffusion', 'CVPR 2022', 'https://arxiv.org/abs/2112.10752', 'available'],
    ['Scalable Diffusion Models with Transformers (DiT)', 'Peebles & Xie', 'Diffusion', 'ICCV 2023', 'https://arxiv.org/abs/2212.09748', 'available'],
    ['Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks', 'Lewis et al.', 'RAG', 'NeurIPS 2020', 'https://arxiv.org/abs/2005.11401', 'available'],
    ['Improving Language Models by Retrieving from Trillions of Tokens (RETRO)', 'Borgeaud et al.', 'RAG', 'ICML 2022', 'https://arxiv.org/abs/2112.04426', 'available'],
    ['Self-RAG: Learning to Retrieve, Generate, and Critique', 'Asai et al.', 'RAG', 'ICLR 2024', 'https://arxiv.org/abs/2310.11511', 'available'],
    ['Language Models are Few-Shot Learners (GPT-3)', 'Brown et al.', 'LLMs', 'NeurIPS 2020', 'https://arxiv.org/abs/2005.14165', 'available'],
    ['Training Language Models to Follow Instructions (InstructGPT)', 'Ouyang et al.', 'LLMs', 'NeurIPS 2022', 'https://arxiv.org/abs/2203.02155', 'available'],
    ['LLaMA: Open and Efficient Foundation Language Models', 'Touvron et al.', 'LLMs', 'arXiv 2023', 'https://arxiv.org/abs/2302.13971', 'available']
  ];
  var PUB_TABS = ['All', 'GAN', 'Transformers', 'Diffusion', 'RAG', 'LLMs'];

  var FACULTY = [
    { initials: 'MJ', name: 'Dr. Abu Shafin Mohammad Mahdee Jameel', title: 'Assistant Professor, Dept. of CSE & Director, CAIR', email: 'mahdee@cse.uiu.ac.bd' }
  ];
  // Course support: faculty who help with the course but are not its teacher or TAs.
  var SUPPORT = [
    { initials: 'SF', name: 'Sheikh Mostofa Amir Foisol', title: 'Lecturer, Dept. of CSE', email: 'foisol@cse.uiu.ac.bd' }
  ];
  // Teaching assistants. linkedin: profile URL; name links to it when set.
  var ASSISTANTS = [
    { name: 'Proshanta Kumer Das', designation: 'Machine Learning Engineer, Softwrd Limited', email: 'pdas2630001@mscse.uiu.ac.bd', linkedin: 'https://www.linkedin.com/in/proshanta-kumer-das/' },
    { name: 'Hamudi Hasan Sonet', designation: 'Senior Programmer, United International University', email: 'hhsonet@gmail.com', linkedin: '' }
  ];

  // page key -> hash slug / label
  var PAGES = {
    home: ['home', 'Home'], info: ['assessment', 'Assessment'], lectures: ['lectures', 'Lectures'], materials: ['materials', 'Materials'],
    team: ['teaching-team', 'Teaching Team'], project: ['project', 'Project'], survey: ['paper-survey', 'Paper survey'],
    reading: ['reading-list', 'Reading list'], pubs: ['publications', 'Publications']
  };
  var ALIAS = { overview: 'home', schedule: 'lectures', assessment: 'info', staff: 'team', faculty: 'team', 'teaching-team': 'team', 'paper-survey': 'survey', 'reading-list': 'reading', publications: 'pubs' };

  var ICON = {
    home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline>',
    info: '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line>',
    lectures: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>',
    materials: '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"></path>',
    team: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path>'
  };
  var icon = function (k) { return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ICON[k] + '</svg>'; };

  var SIDE_KEY = 'aai-v6-sidebar';
  var state = { page: 'home', lec: null, open: [1], filter: 'all', spTab: 'All', pubTab: 'All', sidebar: true, drawer: false, lecList: true, modal: null };
  try { if (localStorage.getItem(SIDE_KEY) === '0') state.sidebar = false; } catch (e) { }

  var isMobile = function () { return window.matchMedia('(max-width: 899px)').matches; };
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var clamp = function (n) { return Math.min(14, Math.max(1, n)); };
  var badge = function (t, v) { return '<span class="bd bd-' + v + '">' + esc(t) + '</span>'; };
  var link = function (path) { return BASE + '/' + path + '/'; };
  var status = function (n) {
    var d = LECTURE_DATES[n] && LECTURE_DATES[n].split('-');
    return d ? [+d[2] + ' ' + MONTHS[+d[1] - 1] + ', ' + d[0], 'outline'] : n < CURRENT ? ['Done', 'secondary'] : n === CURRENT ? ['This week', 'default'] : ['Upcoming', 'outline'];
  };
  var isDl = function (items) { return items.some(function (it) { return it[1] === 'due' || it[1] === 'exam'; }); };
  var arrowLink = function (href, label, ext) { return '<a class="noul" href="' + href + '"><span>' + label + '</span><span class="arr">' + (ext ? '↗' : '→') + '</span></a>'; };
  var goBtn = function (page, label) { return '<button class="reset" data-act="go:' + page + '"><span>' + label + '</span><span class="arr">→</span></button>'; };

  // ---- routing ----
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

  // ---- shell ----
  function sidebar() {
    var navKey = state.page === 'lecture' ? 'lectures' : state.page;
    var nav = ['home', 'info', 'lectures', 'materials', 'team'].map(function (k) {
      return '<button class="reset nav-item' + (navKey === k ? ' on' : '') + '" data-act="go:' + k + '">' + icon(k) + '<span>' + PAGES[k][1] + '</span></button>';
    }).join('');
    var lecs = state.lecList ? L.map(function (l, i) {
      var n = i + 1;
      return '<button class="reset lec-item' + (state.lec === n ? ' on' : '') + (n < CURRENT ? ' past' : '') + (n === CURRENT ? ' cur' : '') + '" data-act="lec:' + n + '"><span class="n">' + pad(n) + '</span><span class="h">' + l[0].replace('Vision Transformer', 'ViT') + '</span><span class="dot"></span></button>';
    }).join('') : '';
    var sub = function (k) { return '<button class="reset link-item' + (state.page === k ? ' on' : '') + '" data-act="go:' + k + '">' + PAGES[k][1] + '</button>'; };
    return '<aside class="side' + (state.drawer ? ' open' : '') + (state.sidebar ? '' : ' hidden') + '" id="side">' +
      '<button class="reset brand" data-act="go:home"><span class="logo">AI</span><span class="stack g2" style="min-width:0"><span class="t1">Advanced AI</span><span class="t2">14 lectures · 100 marks</span></span></button>' +
      '<div class="stack g2"><div class="sec-label">Course</div>' + nav + '</div>' +
      '<div class="stack g2"><button class="reset sec-label sec-toggle" data-act="toggleLecs"><span>Lectures</span><span class="chev" style="transform:' + (state.lecList ? 'rotate(180deg)' : 'none') + '">⌄</span></button>' + lecs + '</div>' +
      '<div class="stack g2"><div class="sec-label">Assignments</div>' + sub('project') + sub('survey') +
      '<a class="link-item" href="' + link('groups') + '"><span>Student groups</span></a><a class="link-item" href="' + link('team-review') + '"><span>Other team review</span></a><a class="link-item" href="' + link('bd-top50') + '"><span>BD AI research survey</span></a></div>' +
      '<div class="stack g2"><div class="sec-label">Resources</div>' + sub('reading') + sub('pubs') +
      '<a class="link-item" href="' + link('announcements') + '"><span>Announcements</span></a><a class="link-item" href="https://udlbook.github.io/udlbook/"><span>UDL book</span><span class="arr">↗</span></a></div>' +
      '<button class="reset who" data-act="go:team"><span class="avatar">MJ</span><span class="stack g2" style="min-width:0"><span class="n1">Dr. A. S. M. Mahdee Jameel</span><span class="n2">Course teacher</span></span></button>' +
      '</aside>';
  }
  function header() {
    var crumb = state.page === 'lecture' ? 'Lecture ' + pad(state.lec) : PAGES[state.page][1];
    var title = state.sidebar ? 'Close sidebar' : 'Open sidebar';
    return '<header class="top"><div class="crumbs">' +
      '<button class="reset icon-btn" data-act="toggleSide" title="' + title + '" aria-label="' + title + '" aria-expanded="' + (isMobile() ? state.drawer : state.sidebar) + '" aria-controls="side"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line></svg></button>' +
      '<span class="vr"></span><a href="' + TEACHING + '">Teaching</a><span class="sep">/</span>' +
      '<button class="reset" data-act="go:home" style="white-space:nowrap">Advanced AI</button><span class="sep">/</span><span class="here">' + crumb + '</span></div>' +
      '<a class="btn btn-dark" href="' + GITHUB + '">GitHub</a></header>';
  }

  // ---- pages ----
  // Resource cards. A '#go:page' link opens a dashboard page; other paths are course pages or full URLs.
  var RESOURCES = [
    ['BOOK', 'Understanding Deep Learning', 'Simon J. D. Prince · free online', 'https://udlbook.github.io/udlbook/'],
    ['LIST', 'Reading list', 'Topics and papers by unit', '#go:reading'],
    ['PAPER', 'Publications', 'Recent papers by topic', '#go:pubs'],
    ['SURVEY', 'Paper survey', 'Pick a paper to survey', '#go:survey'],
    ['TEAM', 'Other team review', 'Review another team\u2019s project', 'team-review'],
    ['GROUPS', 'Student groups', 'Groups formed from the initial class survey', 'groups'],
    ['BD', 'BD AI research survey', 'AI research groups in Bangladesh', 'bd-top50'],
    ['NEWS', 'Announcements', 'Course updates', 'announcements'],
    ['GIT', 'GitHub repository', 'Course source and files', GITHUB]
  ];
  var pick = function (names) { return RESOURCES.filter(function (r) { return names.indexOf(r[1]) > -1; }); };
  var SHADES = ['#7fa58d', '#7a96b8', '#9a8fbb', '#d2ac6b', '#c993a4', '#7db0b0', '#c9807b'];
  function assessChart() {
    var segs = PARTS.map(function (p, i) { return '<i data-i="' + i + '" title="' + esc(p[0]) + ' · ' + p[1] + '" style="flex:' + p[1] + ';background:' + SHADES[i] + '"></i>'; }).join('');
    var rows = PARTS.map(function (p, i) {
      return '<div class="ch-row" data-i="' + i + '"><span class="ch-nm"><i style="background:' + SHADES[i] + '"></i>' + esc(p[0]) + '</span><span class="ch-bar"><b style="width:' + (p[1] / 25 * 100) + '%;background:' + SHADES[i] + '"></b></span><span class="ch-mk">' + p[1] + '</span></div>';
    }).join('');
    return '<div class="card ch-card"><div class="ch-head"><span class="k">Mark distribution</span><span class="mono" style="font-size:12px;color:#71717a">100 marks</span></div><div class="ch-stack" role="img" aria-label="Mark distribution">' + segs + '</div><div class="ch-rows">' + rows + '</div></div>';
  }

  function resCards(list) {
    return list.map(function (r) {
      if (/^#go:/.test(r[3])) return '<button class="reset mat" data-act="go:' + r[3].slice(4) + '"><span class="tag">' + r[0] + '</span><span class="stack g2" style="flex:1;min-width:0;text-align:left"><span class="t">' + esc(r[1]) + '</span><span class="s">' + esc(r[2]) + '</span></span><span class="go">→</span></button>';
      var href = !r[3] ? '' : /^https?:/.test(r[3]) ? r[3] : link(r[3]);
      var ext = /^https?:/.test(r[3]);
      return '<a class="mat' + (href ? '' : ' plain') + '" ' + (href ? 'href="' + esc(href) + '"' + (ext ? ' target="_blank" rel="noopener"' : '') : '') + '><span class="tag">' + r[0] + '</span><span class="stack g2" style="flex:1;min-width:0"><span class="t">' + esc(r[1]) + '</span><span class="s">' + esc(r[2]) + '</span></span><span class="go">' + (href ? (ext ? '↗' : '→') : '') + '</span></a>';
    }).join('');
  }

  function homeResources() { return resCards(RESOURCES); }

  // Decorative hero art: a small attention snippet and floating symbols.
  function heroArt() {
    var k = function (t) { return '<span class="c-k">' + t + '</span>'; };
    var f = function (t) { return '<span class="c-f">' + t + '</span>'; };
    var cm = function (t) { return '<span class="c-c">' + t + '</span>'; };
    var lines = [
      k('def') + ' ' + f('attention') + '(q, k, v):',
      '    s = q @ k.T / ' + f('sqrt') + '(d)',
      '    w = ' + f('softmax') + '(s)',
      '    ' + k('return') + ' w @ v',
      '',
      cm('# attention is all you need')
    ];
    var chips = [['Q·K', 'c1'], ['GAN', 'c2'], ['∇', 'c3'], ['RAG', 'c4'], ['LLM', 'c5'], ['x₀', 'c6'], ['β', 'c7'], ['↦', 'c8']];
    return '<div class="hero-art" aria-hidden="true"><div class="code-win"><div class="code-bar"><i></i><i></i><i></i><span>attention.py</span></div><pre class="code-body">' +
      lines.map(function (l, i) { return '<span class="cl"><b>' + (i + 1) + '</b>' + l + '</span>'; }).join('') + '</pre></div>' +
      chips.map(function (c) { return '<span class="chipx ' + c[1] + '">' + c[0] + '</span>'; }).join('') + '</div>';
  }

  function home() {
    var c = CURRENT, h = L[c - 1], us = UNITS_OF[h[0]];
    var curUnit = us ? unitLabel(us) : c === 1 ? 'Course overview' : 'Review session';
    var deadlines = [];
    L.forEach(function (l, i) { l[1].forEach(function (it) { if ((it[1] === 'due' || it[1] === 'exam') && i + 1 >= c) deadlines.push({ t: it[0].replace('Due · ', ''), n: pad(i + 1), ex: it[1] === 'exam', due: it[1] === 'due' }); }); });
    var nd = deadlines[0] ? { n: deadlines[0].n, label: (deadlines[0].ex ? '' : 'Due · ') + deadlines[0].t } : { n: '—', label: 'No deadlines left' };
    var upcoming = L.slice(c - 1, c + 3).map(function (l, i) {
      var n = c + i, now = n === c, last = n === Math.min(L.length, c + 3);
      var tags = l[1].map(function (it) { return badge(it[0], TV[it[1]]); }).join('');
      return '<button class="reset tl-item' + (now ? ' now' : '') + (last ? ' last' : '') + '" data-act="lec:' + n + '"><span class="tl-dot"></span>' +
        '<span class="stack g4" style="min-width:0"><span class="tl-top"><span class="mono tl-n">L' + pad(n) + '</span><span class="tl-t">' + l[0] + '</span>' + (now ? '<span class="tag-now">' + status(n)[0] + '</span>' : '') + '</span>' +
        (tags ? '<span class="badges">' + tags + '</span>' : '') + '</span></button>';
    }).join('');
    return '<div class="stack g40">' +
      '<section class="hero">' + heroArt() + '<div class="hero-in"><span class="pill"><i></i>Dept. of CSE · United International University</span><h1>Advanced Artificial Intelligence</h1>' +
      '<p>This course covers modern deep learning through lectures, paper reading and a term project. We start with generative adversarial networks, move through attention and Transformers, diffusion models and retrieval-augmented generation, and end with large language models. Alongside the lectures you will survey recent papers in your field, define and build a research project grounded in 20–30 recent papers, and review other teams’ work.</p>' +
      '<div class="row wrap g8"><button class="reset btn btn-dark btn-lg" data-act="lec:' + c + '">Continue · Lecture ' + pad(c) + ' <span style="opacity:.6">→</span></button><button class="reset btn btn-out btn-lg" data-act="go:lectures">View schedule</button></div></div>' +
      '<div class="hero-stats"><div><span class="k">Progress</span><span class="big">' + pad(c) + '<span class="of"> / 14</span></span><span class="bar"><i style="width:' + (c / 14 * 100) + '%"></i></span></div>' +
      '<div><span class="k">This week</span><span class="big">' + h[0] + '</span><span class="k" style="font-weight:400">' + curUnit + '</span></div>' +
      '<div><span class="k">Next deadline</span><span class="big">Lecture ' + nd.n + '</span><span class="k" style="font-weight:400">' + esc(nd.label) + '</span></div>' +
      '<div><span class="k">Assessment</span><span class="big">100<span class="of"> marks</span></span><span class="k" style="font-weight:400">7 parts · midterm L07 · final L14</span></div></div></section>' +

      '<section class="stack g16"><h2 class="h2">General information</h2><div class="grid2">' +
      '<div class="card person-card"><span class="k">Course teacher</span><div class="row g16" style="gap:14px"><span class="av" style="width:44px;height:44px;font-size:14px">MJ</span><span class="stack g3" style="min-width:0"><span style="font-size:15px;font-weight:600;line-height:1.3;text-wrap:pretty">Dr. Abu Shafin Mohammad Mahdee Jameel</span><span class="muted" style="font-size:13px;line-height:1.4">Assistant Professor, Dept. of CSE &amp; Director, CAIR</span></span></div>' +
      '<div class="row wrap g8" style="margin-top:auto"><a class="btn btn-dark noul" href="mailto:mahdee@cse.uiu.ac.bd"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><rect x="2" y="4" width="20" height="16" rx="2"></rect><path d="m22 7-10 5L2 7"></path></svg>mahdee@cse.uiu.ac.bd</a><button class="reset btn btn-out" data-act="go:team">Teaching team</button></div></div>' +
      '<div class="card person-card"><span class="k">Main book</span><div class="row" style="gap:14px"><span class="book">UDL</span><span class="stack g3" style="min-width:0"><span style="font-size:15px;font-weight:600;line-height:1.3">Understanding Deep Learning</span><span class="muted" style="font-size:13px">Simon J. D. Prince · free online</span></span></div>' +
      '<div class="row wrap g8" style="margin-top:auto"><a class="btn btn-out noul" href="https://udlbook.github.io/udlbook/">Read the book <span style="color:#a1a1aa">↗</span></a><span class="btn" style="background:#f4f4f5;color:#3f3f46;font-weight:400">Bring the printout each class</span></div></div></div>' +
      '<div class="card hid"><div class="between" style="padding:14px 20px;border-bottom:1px solid #e4e4e7"><span style="font-size:14px;font-weight:600">Key dates</span><span class="mono muted" style="font-size:12px">14 lectures · 5 units</span></div>' +
      '<div class="dates"><button class="reset" data-act="lec:7"><span class="k">Midterm</span><span class="big">Lecture 07</span><span class="k" style="font-weight:400">10 marks · based on papers</span></button>' +
      '<button class="reset" data-act="lec:12"><span class="k">Project due</span><span class="big">Lecture 12</span><span class="k" style="font-weight:400">25 marks</span></button>' +
      '<button class="reset" data-act="lec:14"><span class="k">Final</span><span class="big">Lecture 14</span><span class="k" style="font-weight:400">15 marks · other teams’ projects</span></button></div></div>' +
      '</section>' +

      '<div class="grid2 w"><section class="stack g16" style="min-width:0"><div class="between" style="align-items:baseline"><h2 class="h2">Upcoming lectures</h2><button class="reset link-more" data-act="go:lectures">All 14 →</button></div><div class="card tl-card"><div class="tl">' + upcoming + '</div></div></section>' +
      '<section class="stack g16" style="min-width:0"><div class="between" style="align-items:baseline"><h2 class="h2">Assessment</h2><button class="reset link-more" data-act="go:info">Full assessment →</button></div>' + assessChart() + '</section></div>' +
      '<section class="stack g16"><div class="between" style="align-items:baseline"><h2 class="h2">Resources</h2><span class="muted" style="font-size:13px">Course pages, papers and links</span></div><div class="mats wrapt">' + homeResources() + '</div></section></div>';
  }

  function assessTiles() {
    var segs = PARTS.map(function (p, i) { return '<i title="' + esc(p[0]) + ' · ' + p[1] + '" style="flex:' + p[1] + ';background:' + SHADES[i] + '"></i>'; }).join('');
    var tiles = PARTS.map(function (p, i) {
      return '<div class="at" role="button" tabindex="0" aria-label="' + esc(p[0]) + ' details" data-act="modal:' + i + '" style="--c:' + SHADES[i] + '"><div class="at-top"><span class="at-nm">' + esc(p[0]) + '</span><span class="at-mk">' + p[1] + '</span></div><div class="at-bar"><i style="width:' + (p[1] / 25 * 100) + '%"></i></div><div class="at-foot"><p>' + esc(p[2]) + '</p></div></div>';
    }).join('');
    return '<div class="card asm"><div class="asm-head"><span class="k">Total</span><span class="asm-tot"><b>100</b> marks · 7 components</span></div><div class="asm-stack" role="img" aria-label="Mark distribution">' + segs + '</div><div class="asm-grid">' + tiles + '</div></div>';
  }
  function info() {
    return '<div class="stack g32"><div class="stack g8"><h1 class="h1">Assessment</h1><p class="sub">How the course is assessed. 100 marks across seven parts. Click a part for details.</p></div>' +
      assessTiles() +
      '<section class="soft" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px 24px"><div class="stack g4"><span style="font-size:14px;font-weight:500">Book printout</span><span class="muted" style="font-size:13px">Bring the chapter for the next class.</span></div>' +
      '<div class="stack g4"><span style="font-size:14px;font-weight:500">Special notes</span><span class="muted" style="font-size:13px">Things to do and questions to ask.</span></div>' +
      '<div class="stack g4"><span style="font-size:14px;font-weight:500">Class log</span><span class="muted" style="font-size:13px">What you learned · 2 marks per class.</span></div></section></div>';
  }

  function lectures() {
    var rows = L.map(function (l, i) {
      var n = i + 1, st = status(n);
      return '<div class="trow cols-lec clickable' + (state.filter === 'deadlines' && !isDl(l[1]) ? ' dim' : '') + '" style="' + (n === CURRENT ? 'background:#fafafa' : '') + '" data-act="lec:' + n + '"><span class="num">' + pad(n) + '</span><span style="font-weight:500">' + l[0] + '</span>' +
        '<div class="badges">' + l[1].map(function (it) { return badge(it[0], TV[it[1]]); }).join('') + '</div><span class="jstart">' + badge(st[0], st[1]) + '</span></div>';
    }).join('');
    var f = [['all', 'All'], ['deadlines', 'Deadlines']].map(function (x) { return '<button class="reset' + (state.filter === x[0] ? ' on' : '') + '" data-act="filter:' + x[0] + '">' + x[1] + '</button>'; }).join('');
    return '<div class="stack g24"><div class="between wrap" style="align-items:flex-end;gap:16px"><div class="stack g8"><h1 class="h1">Lectures</h1><p class="sub">14 lectures. Click one to open its page.</p></div><div class="seg">' + f + '</div></div>' +
      '<div class="card sx"><div style="min-width:600px"><div class="thead cols-lec"><span>#</span><span>Topic</span><span>Activities</span><span>Status</span></div>' + rows + '</div></div></div>';
  }

  function planItem(p) {
    var href = p[3] || '', nb;
    if (/^page:/.test(href)) href = link(href.slice(5).split('#')[0]) + (href.indexOf('#') > -1 ? '#' + href.split('#')[1] : '');
    else if (/^notebook:/.test(href)) { nb = (TOPIC_CODE[href.slice(9)] || []).filter(function (c) { return c[3]; })[0]; href = nb ? nbUrl(nb) : ''; }
    return { t: p[0], desc: p[1], label: TL[p[2]], v: TV[p[2]] || 'outline', href: href, links: p[4] || [], points: p[5] || [] };
  }
  // Files on one row and notebooks on the next; with three cards or fewer in all, they share a row.
  function matRows(files, code) {
    var all = files.concat(code);
    if (all.length <= 3) return '<div class="' + (all.length === 3 ? 'mats' : 'mats nb') + '">' + all.join('') + '</div>';
    return (files.length ? '<div class="' + (files.length > 3 ? 'mats nb' : 'mats') + '">' + files.join('') + '</div>' : '') + '<div class="mats nb">' + code.join('') + '</div>';
  }
  function lecture() {
    var n = state.lec, h = L[n - 1][0], items = L[n - 1][1], us = UNITS_OF[h], st = status(n);
    var list = LECTURE_PLAN[n] ? LECTURE_PLAN[n].map(planItem) : n === 1
      ? AGENDA.map(function (a) { return { t: a[0], desc: a[1], href: a[3] || (a[0] === 'Survey / exam' ? SURVEY_FORM_URL : ''), label: a[2] === '—' ? 'Overview' : a[2], v: a[2] === '—' ? 'secondary' : 'outline' }; })
      : (us || []).map(function (u) { return { t: TOPICS[u][0], desc: u === 0 ? 'Book: Understanding Deep Learning, chapter 15.' : 'Readings on the course reading list.', label: TL.topic, v: 'outline' }; })
        .concat(items.map(function (it) { return { t: it[0].replace('Due · ', ''), desc: DESC[it[0]] || '', label: TL[it[1]], v: TV[it[1]] }; }));
    var nextDue = n < 14 ? L[n][1].filter(function (it) { return it[1] === 'due' || it[1] === 'exam'; }).map(function (it) { return it[0].replace('Due · ', ''); }) : [];
    var prep = n === 1 ? ['Expect a 30–40 minute level survey', 'Bring something to take notes']
      : ['Bring the book printout for this class', 'Notes: things to do and questions to ask'].concat(nextDue.length ? ['Due next lecture: ' + nextDue.join(', ')] : []);
    var unit = us ? unitLabel(us) : n === 1 ? 'Level survey, course overview and how this course works' : h === 'Review' ? 'Review session' : 'Assessment';
    var m = MATERIALS[n] || {};
    var locked = function (t, sub) { return '<div class="mat locked"><span class="tag">' + LOCK + '</span><span class="stack g2" style="flex:1;min-width:0"><span class="t">' + esc(t) + '</span><span class="s">' + sub + '</span></span></div>'; };
    var mat = function (tag, t, href, sub) { return '<a class="mat' + (href ? '' : ' off') + '" ' + (href ? 'href="' + esc(href) + '" target="_blank" rel="noopener"' : '') + '><span class="tag">' + tag + '</span><span class="stack g2" style="flex:1;min-width:0"><span class="t">' + esc(t) + '</span><span class="s">' + (href ? sub : sub || 'Not posted yet') + '</span></span><span class="go">' + (href ? '↗' : '') + '</span></a>'; };
    var papers = (m.papers || []).map(function (p) { return mat('PDF', p[0], p[1], p[2] || 'Paper'); });
    var readings = (m.readingMaterials || []).map(function (r) {
      return mat('WEB', r[0], r[1], esc(r[2] || 'Supplementary reading'));
    });
    var code = codeFor(n), codeLinks = m.codeLinks || [], codeCards = codeLinks.map(function (c) { return mat('CODE', c[0], c[1], c[2] || 'Example code'); });
    code.forEach(function (c) {
      codeCards.push(c[3] ? mat('TODO', 'Code · TODO', nbUrl(c), c[0] + ' · Colab') : locked('Private', 'Code · TODO · locked'));
      if (c[2]) codeCards.push(c[4] ? mat('SOL', 'Code · Solution', solUrl(c), c[0] + ' · Colab') : locked('Code · Solution', 'Locked'));
    });
    var posted = (m.slides ? 1 : 0) + (m.notes ? 1 : 0) + booksOf(m).length + readings.length + papers.length + codeLinks.length + code.filter(function (c) { return c[3]; }).length;
    // Once anything is posted, only posted files are shown; until then, empty placeholders show what to expect.
    var mats = posted
      ? (m.slides ? [mat('PPT', m.slidesTitle || 'Slides', m.slides, m.slidesInfo || 'Lecture ' + pad(n))] : []).concat(m.notes ? [mat('TXT', 'Class notes', m.notes, 'Lecture ' + pad(n))] : [])
          .concat(booksOf(m).map(function (b) { return mat('BOOK', b[0], b[1], b[2] || 'Book'); })).concat(readings, papers)
      : [mat('PPT', 'Slides', '', ''), mat('TXT', 'Class notes', '', ''), mat('PDF', 'Papers', '', '')];
    return '<div class="stack g32"><div class="stack g12"><button class="reset back" data-act="go:lectures">← All lectures</button>' +
      '<div class="row g10"><span class="eyebrow">Lecture ' + pad(n) + ' of 14</span>' + badge(st[0], st[1]) + '</div><h1 class="h1">' + h + '</h1><p class="sub">' + unit + '</p></div>' +
      '<section class="stack g12"><h2 class="h2">In this lecture</h2><div class="card hid">' + list.map(function (x) { return '<div class="item-row">' + badge(x.label, x.v) + '<div class="stack g3" style="min-width:0">' + (x.href ? '<a class="t noul" href="' + esc(x.href) + '" target="_blank" rel="noopener">' + esc(x.t) + ' ↗</a>' : '<span class="t">' + esc(x.t) + '</span>') + '<span class="d">' + esc(x.desc) + '</span>' + (x.points && x.points.length ? '<ul class="d" style="margin:4px 0 0;padding-left:18px">' + x.points.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' : '') + (x.links && x.links.length ? '<span class="row wrap g6" style="margin-top:4px">' + x.links.map(function (l) { return '<a class="pchip" href="' + esc(l[1]) + '" target="_blank" rel="noopener">' + esc(l[0]) + ' ↗</a>'; }).join('') + '</span>' : '') + '</div></div>'; }).join('') + '</div></section>' +
      '<section class="stack g12"><div class="between" style="align-items:baseline"><h2 class="h2">Materials</h2><span class="muted" style="font-size:13px">' + (posted ? posted + ' posted' : 'Nothing posted yet') + '</span></div>' + matRows(mats, codeCards.length ? codeCards : [mat('CODE', 'Code', '', m.topicCode === false ? 'Will be available soon' : '')]) + '</section>' +
      '<section class="stack g12"><h2 class="h2">Prepare</h2><ul class="bullets">' + prep.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul></section>' +
      '<div class="pn"><button class="reset" style="opacity:' + (n > 1 ? 1 : .35) + '" data-act="lec:' + clamp(n - 1) + '"><span class="l1">← Previous</span><span class="l2">' + (n > 1 ? pad(n - 1) + ' · ' + L[n - 2][0] : 'Start') + '</span></button>' +
      '<button class="reset r" style="opacity:' + (n < 14 ? 1 : .35) + '" data-act="lec:' + clamp(n + 1) + '"><span class="l1">Next →</span><span class="l2">' + (n < 14 ? pad(n + 1) + ' · ' + L[n][0] : 'End') + '</span></button></div></div>';
  }

  function materials() {
    var posted = 0, seen = [];
    var rows = L.map(function (l, i) {
      var n = i + 1, m = MATERIALS[n] || {}, papers = m.papers || [], code = codeFor(n);
      posted += (m.slides ? 1 : 0) + (m.notes ? 1 : 0) + booksOf(m).length + papers.length + (m.codeLinks || []).length;
      code.forEach(function (c) { if (c[3] && seen.indexOf(c) < 0) { seen.push(c); posted++; } });
      var f = function (href, label) { return href ? '<a class="mchip" href="' + esc(href) + '">' + label + ' <span style="color:#a1a1aa">↗</span></a>' : '<span class="dash">—</span>'; };
      return '<div class="trow cols-mat" style="' + (n === CURRENT ? 'background:#fafafa' : '') + '"><span class="num">' + pad(n) + '</span><button class="reset" style="font-weight:500;justify-self:start" data-act="lec:' + n + '">' + l[0] + '</button>' +
        '<span class="row">' + f(m.slides, 'Slides') + '</span><span class="row">' + f(m.notes, 'Notes') + '</span>' +
        '<span class="row wrap g6" style="min-width:0">' + (papers.length ? papers.map(function (p) { return '<a class="pchip" href="' + esc(p[1]) + '" title="' + esc(p[0]) + '">' + esc(p[0]) + '</a>'; }).join('') : '<span class="dash">—</span>') + '</span>' +
        '<span class="row wrap g6" style="min-width:0">' + (code.length || m.codeLinks ? code.map(codeChips).join('') + (m.codeLinks || []).map(function (c) { return chip(c[1], esc(c[0]), c[0]); }).join('') : '<span class="dash">—</span>') + '</span></div>';
    }).join('');
    return '<div class="stack g32"><div class="between wrap" style="align-items:flex-end;gap:16px"><div class="stack g8"><h1 class="h1">Materials</h1><p class="sub">Course files and links, plus slides, notes, papers and example code for every lecture.</p></div><span class="pill-count">' + (posted ? posted + (posted === 1 ? ' file' : ' files') + ' posted' : 'Nothing posted yet') + '</span></div>' +
      '<section class="stack g16"><h2 class="h2">Course files</h2><div class="mats wrapt">' + resCards(pick(['Understanding Deep Learning', 'Reading list', 'Publications', 'Paper survey'])) + '</div></section>' +
      '<section class="stack g16"><h2 class="h2">Lecture materials</h2><div class="card sx"><div class="tbl"><div class="thead cols-mat"><span>#</span><span>Topic</span><span>Slides</span><span>Notes</span><span>Papers</span><span>Code</span></div>' + rows + '</div></div></section></div>';
  }

  function team() {
    function cards(list) { return list.map(function (f) {
      return '<div class="card people"><div class="av" style="flex:none;min-width:56px;height:56px;padding:0 12px;border-radius:999px;font-size:15px">' + f.initials + '</div>' +
        '<div class="stack g6" style="min-width:0"><span style="font-size:16px;font-weight:600;letter-spacing:-.01em;line-height:1.3;text-wrap:pretty">' + esc(f.name) + '</span><span class="muted" style="font-size:14px;line-height:1.45;text-wrap:pretty">' + esc(f.title) + '</span>' +
        '<a class="person-mail" style="align-self:flex-start" href="mailto:' + esc(f.email) + '">' + esc(f.email) + '</a></div></div>';
    }).join(''); }
    function people(h, list) {
      return list.length ? '<section class="stack g16"><h2 class="h2">' + h + '</h2><div style="display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr))">' + cards(list) + '</div></section>' : '';
    }
    var ta = ASSISTANTS.map(function (t) {
      var name = t.linkedin ? '<a class="ta-link" href="' + esc(t.linkedin) + '" target="_blank" rel="noopener">' + esc(t.name) + '</a>' : '<span class="ta-link">' + esc(t.name) + '</span>';
      var mail = t.email ? '<a class="person-mail" href="mailto:' + esc(t.email) + '">' + esc(t.email) + '</a>' : '<span class="muted">—</span>';
      return '<tr><td>' + name + '</td><td>' + esc(t.designation) + '</td><td>' + mail + '</td></tr>';
    }).join('');
    return '<div class="stack g32"><div class="stack g8"><h1 class="h1">Teaching Team</h1><p class="sub">Faculty and teaching assistants for this course.</p></div>' +
      people('Course teacher', FACULTY) + people('Course support', SUPPORT) +
      '<section class="stack g16"><h2 class="h2">Teaching assistants</h2><div class="card ta-wrap"><table class="ta-table"><thead><tr><th>Name</th><th>Designation</th><th>Email</th></tr></thead><tbody>' + ta + '</tbody></table></div></section></div>';
  }

  function stat(k, v, s) { return '<div><span class="k">' + k + '</span><span class="big">' + v + '</span><span class="k" style="font-weight:400">' + s + '</span></div>'; }
  function project() {
    var ms = MILESTONES.map(function (m) {
      var st = status(m[0]), done = m[0] < CURRENT, now = m[0] === CURRENT;
      return '<button class="reset ms' + (done ? ' done' : '') + '" data-act="lec:' + m[0] + '"><span class="stack" style="align-items:center"><span class="pin' + (done || now ? ' on' : '') + '"></span></span><span class="stack g3" style="min-width:0"><span class="t">' + m[1] + '</span><span class="d">' + m[2] + '</span></span>' +
        '<span class="row g8">' + badge(st[0], st[1]) + '<span class="ln">L' + pad(m[0]) + '</span></span></button>';
    }).join('');
    return '<div class="stack g36"><div class="stack g10"><span class="eyebrow">Assignment · 25 marks</span><h1 class="h1">Project</h1><p class="lede">A term research project in one of the class topics, grounded in recent papers and built over the semester.</p></div>' +
      '<div class="stats">' + stat('Proposal', '5', 'marks') + stat('Problem statement', '10', 'marks') + stat('Implementation', '10', 'marks') + stat('Submission', 'L12', 'Lecture 12') + '</div>' +
      '<section class="stack g16"><h2 class="h2">Milestones</h2><div class="card" style="padding:8px 22px">' + ms + '</div></section>' +
      '<section class="stack g16"><h2 class="h2">Requirements</h2><ul class="bullets" style="gap:8px"><li>Problem statement: what is the problem, and how will it be solved?</li><li>Ground it in 20–30 papers from venues like CVPR and EMNLP, 2025–2026.</li><li>Base it on class topics; prefer well-cited work or papers from strong institutions.</li><li>Ideas outside the syllabus are welcome.</li></ul></section>' +
      '<section class="soft between wrap" style="gap:16px"><div class="stack g4"><span style="font-size:14px;font-weight:500">Start with the reading list</span><span class="muted" style="font-size:13px">Curated papers by topic, links only.</span></div><button class="reset btn btn-dark" data-act="go:reading">Reading list →</button></section></div>';
  }

  function survey() {
    var tab = state.spTab;
    var rows = SURVEY_PAPERS.filter(function (p) { return tab === 'All' || p[2] === tab; }).map(function (p) {
      var taken = p[5] === 'taken';
      return '<div class="trow cols-sp"><span class="stack g2" style="min-width:0"><a class="sp-p" href="' + esc(p[4]) + '">' + esc(p[0]) + ' <span style="color:#a1a1aa;text-decoration:none">↗</span></a><span class="muted" style="font-size:12px">' + esc(p[1]) + ' · <span class="mono">' + esc(p[3]) + '</span></span></span>' +
        '<span class="tp">' + esc(p[2]) + '</span><span class="st' + (taken ? ' taken' : '') + '"><i></i>' + (taken ? 'Taken' : 'Available') + '</span></div>';
    }).join('');
    var avail = SURVEY_PAPERS.filter(function (p) { return p[5] !== 'taken'; }).length;
    var tabs = PUB_TABS.map(function (l) { return '<button class="reset' + (tab === l ? ' on' : '') + '" data-act="sp:' + l + '">' + l + '</button>'; }).join('');
    var pairs = ['Weeks 4 + 5', 'Weeks 5 + 6', 'Weeks 7 + 8', 'Weeks 9 + 10', 'Weeks 11 + 12'].map(function (w) { return '<span class="chip-lg">' + w + '</span>'; }).join('');
    return '<div class="stack g36"><div class="stack g10"><span class="eyebrow">Assignment · 10 marks</span><h1 class="h1">Paper survey</h1><p class="lede">Your own survey of recent, impactful work in your field, presented to the class as a 15-minute video.</p></div>' +
      '<div class="stats">' + stat('Marks', '10', 'of 100') + stat('Format', '15 min', 'video') + stat('Starts', 'Week 4', 'field dependent') + stat('Rubric', 'TBA', 'to be added') + '</div>' +
      '<section class="stack g16"><h2 class="h2">Requirements</h2><ul class="bullets" style="gap:8px"><li>Make your own survey as a 15-minute video.</li><li>Cover recent, impactful works.</li><li>The class presentation must be a video.</li><li>Field dependent. Starts from week 4.</li></ul></section>' +
      '<section class="stack g16"><div class="row g10"><h2 class="h2">Week pairings</h2><span class="bd" style="border-color:#e4e4e7;color:#71717a">To be confirmed</span></div><div class="row wrap g8">' + pairs + '</div></section>' +
      '<section class="stack g16"><div class="between wrap"><div class="stack g4"><h2 class="h2">Available papers</h2><span class="muted" style="font-size:13px">' + avail + ' of ' + SURVEY_PAPERS.length + ' available</span></div><div class="seg sm">' + tabs + '</div></div>' +
      '<div class="card sx"><div style="min-width:420px"><div class="thead cols-sp"><span>Paper</span><span>Topic</span><span>Status</span></div>' + rows + '</div></div>' +
      '<span class="muted" style="font-size:12px">Pick one per team and tell the course teacher; taken papers are marked here.</span></section>' +
      '<section class="card between wrap" style="padding:20px 24px;gap:16px"><div class="stack g4"><span style="font-size:15px;font-weight:600">How to read a paper</span><span class="muted" style="font-size:13px">Covered in the first class, walked through on a real paper.</span></div><button class="reset btn btn-out" data-act="lec:1">Lecture 01 →</button></section></div>';
  }

  // The paper each topic builds on, shown in bold above the topic's reading list. [title, url, authors and venue]
  var BASE_PAPERS = {
    'GAN': [['Generative Adversarial Networks', 'https://arxiv.org/abs/1406.2661', 'Goodfellow et al., NeurIPS 2014']],
    'Attention & Transformers': [['Attention Is All You Need', 'https://arxiv.org/abs/1706.03762', 'Vaswani et al., NeurIPS 2017']],
    'Diffusion & distillation': [
      ['Denoising Diffusion Probabilistic Models', 'https://arxiv.org/abs/2006.11239', 'Ho et al., NeurIPS 2020'],
      ['Distilling the Knowledge in a Neural Network', 'https://arxiv.org/abs/1503.02531', 'Hinton et al., 2015']
    ],
    'Retrieval-augmented generation': [['Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks', 'https://arxiv.org/abs/2005.11401', 'Lewis et al., NeurIPS 2020']],
    'Large language models': [
      ['Language Models are Few-Shot Learners', 'https://arxiv.org/abs/2005.14165', 'Brown et al., NeurIPS 2020 (GPT-3)'],
      ['Improving Language Understanding by Generative Pre-Training', 'https://cdn.openai.com/research-covers/language-unsupervised/language_understanding_paper.pdf', 'Radford et al., OpenAI 2018 (GPT-1)']
    ]
  };
  var PAPER_FOLDERS = {
    'GAN': 'https://drive.google.com/drive/folders/1qhox9pPzXsa0MQwbBiEbLg5vLD0kQQd3?usp=sharing',
    'Attention & Transformers': 'https://drive.google.com/drive/folders/1GcrPH8MwF2e6xtPtBx92HS7gCLCGmGuC?usp=sharing',
    'Diffusion & distillation': 'https://drive.google.com/drive/folders/1EMj5jtjwg_fGYlgk8WyrFA2sLnnStXpu?usp=sharing',
    'Retrieval-augmented generation': 'https://drive.google.com/drive/folders/1ABKZcJlU85CYmhBcY5s0HjDHt-fLmV1Y?usp=sharing',
    'Large language models': 'https://drive.google.com/drive/folders/1W6sEqIr8NGCQlsrbrga69TolQq6CrBGW?usp=sharing'
  };

  // Topics listed here show each paper as its own link instead of a single folder link.
  var PAPER_LISTS = {
    'GAN': [
      ['Generative Adversarial Diffusion', 'https://drive.google.com/file/d/11A0kSm8kAUfHHBwuL6nXe8aN8HG9RgS2/view?usp=sharing'],
      ['Exploring Sparse MoE in GANs for Text-conditioned Image Synthesis', 'https://drive.google.com/file/d/1UmhgrPwEKi7GgJ2kMj902KLrmv8gKOpy/view?usp=sharing'],
      ['Adversarial Diffusion Compression for Real-World Image Super-Resolution', 'https://drive.google.com/file/d/1LajBSE00HgCn9QgF7zLza5k-vsUOFLcS/view?usp=sharing'],
      ['Reference-Based 3D-Aware Image Editing with Triplanes', 'https://drive.google.com/file/d/1ZlxvOJijqO1ePsyRs6WiMA9SsaS6jSez/view?usp=sharing'],
      ['Exploring Semantic Feature Discrimination for Perceptual Image Super-Resolution and Opinion-Unaware No-Reference Image Quality Assessment', 'https://drive.google.com/file/d/1IA5ZA8jnpRiXxw3RQGklJLejhMBsD54z/view?usp=sharing'],
      ['AvatarArtist: Open-Domain 4D Avatarization', 'https://drive.google.com/file/d/1w0XimsVd2Q_XrwjgE71CC-VwZxv74Vk5/view?usp=sharing'],
      ['The Image as Its Own Reward: Reinforcement Learning with Adversarial Reward for Image Generation', 'https://drive.google.com/file/d/1gf6y0Zo66MWSh_LqbRj2dysiyZBplrir/view?usp=sharing']
    ],
    'Attention & Transformers': [
      ['MambaVision: A Hybrid Mamba-Transformer Vision Backbone', 'https://drive.google.com/file/d/1HuURVDluQhK6193zyh3Q419jKIQe_ZJX/view?usp=sharing'],
      ['Transformers without Normalization', 'https://drive.google.com/file/d/1x4X4Il7diTRYRclATflfIgWghnbqwdxJ/view?usp=sharing'],
      ['Flash3D: Super-scaling Point Transformers through Joint Hardware-Geometry Locality', 'https://drive.google.com/file/d/18W9c52jFNWaCY8dIHYel18zRw8II8d8M/view?usp=sharing'],
      ['TAS-LoRA: Transformer Architecture Search with Mixture-of-LoRA Experts', 'https://drive.google.com/file/d/1GdqJA5uAmFBl61VCUIDEwC6wgNR4ttiE/view?usp=sharing'],
      ['Core Context Aware Transformers for Long Context Language Modeling', 'https://drive.google.com/open?id=1c6dvx132h-z_1TCXl9m3oFiZKkRSuspP'],
      ['Stronger Normalization-Free Transformers', 'https://drive.google.com/open?id=1VCBTvErkCflMqZuFHsXGqWk0nk3PcnPu'],
      ['Affine-Scaled Attention: Towards Flexible and Stable Transformer Attention', 'https://drive.google.com/open?id=1Q_6LfntFPZ_5KLTrutWa-CBHtu3G_W3O'],
      ['Self-Improving Transformers Overcome Easy-to-Hard and Length Generalization Challenges', 'https://drive.google.com/file/d/1AQvnQhrCUS0t25E-xb1KGorEqTmahbDY/view?usp=sharing'],
      ['Consensus Is All You Get: The Role of Attention in Transformers', 'https://drive.google.com/file/d/1eFDx98r43w86zB4E57Nm0qoDoGql04tY/view?usp=sharing']
    ],
    'Diffusion & distillation': [
      ['LaVin-DiT: Large Vision Diffusion Transformer', 'https://drive.google.com/file/d/1xRScbnPcQeIlx_IQyfYj833_poltlHUe/view?usp=sharing'],
      ['Dual Diffusion for Unified Image Generation and Understanding', 'https://drive.google.com/file/d/1PpUhFdmmcxgHM3Opzub1Bys1l7WWPNOF/view?usp=sharing'],
      ['EDiT: Efficient Diffusion Transformers with Linear Compressed Attention', 'https://drive.google.com/file/d/1lTKKdb84qfiItLrrwiGImzH7z1qfX1sD/view?usp=sharing'],
      ['Accelerated Diffusion Models via Speculative Sampling', 'https://drive.google.com/file/d/1MFEtAUVnVNClHJDLK8teTcH47ycTIKpF/view?usp=sharing'],
      ['Distributional Diffusion Models with Scoring Rules', 'https://drive.google.com/file/d/1cTp_Qg4CDAi_5wG7HijbBsbE9VqL4isR/view?usp=sharing'],
      ['Guiding Token-Sparse Diffusion Models', 'https://drive.google.com/file/d/1N7cniG3rQSGYfjVVHnizziNeO73D_wpH/view?usp=sharing'],
      ['DiP: Taming Diffusion Models in Pixel Space', 'https://drive.google.com/file/d/1Au4sLLOSu-82xrX8NyesdA3teFD4HZNT/view?usp=sharing'],
      ['Trainable Log-linear Sparse Attention for Efficient Diffusion Transformers', 'https://drive.google.com/file/d/1hV81eK3hlac1DsYleTEIT-uSh0GfVVSi/view?usp=sharing'],
      ['Scaling Diffusion Transformers Efficiently via μP', 'https://drive.google.com/file/d/1moQD8to--P9iqdSEu8AREZT5X0IGN8RA/view?usp=sharing'],
      ['Diffusion Beats Autoregressive in Data-Constrained Settings', 'https://drive.google.com/file/d/1KOb2Ewa2qPTYW3UobkioCadxxty10A5P/view?usp=sharing']
    ],
    'Retrieval-augmented generation': [
      ['RAG-Instruct: Boosting LLMs with Diverse Retrieval-Augmented Instructions', 'https://drive.google.com/file/d/1ScPOXYZcXAe6w31Avtyeu-ezjK3ZTpuL/view?usp=sharing'],
      ['RAG+: Enhancing Retrieval-Augmented Generation with Application-Aware Reasoning', 'https://drive.google.com/file/d/15_O1it-hYd2eirmly6-XuwTLO1ebhi5k/view?usp=sharing'],
      ['Retrieval-Augmented Generation with Estimation of Source Reliability', 'https://drive.google.com/file/d/1_Fvn8Bifhl0XReTrbtvmGFVXC6XqI-JU/view?usp=sharing'],
      ['Improving Multilingual Retrieval-Augmented Language Models through Dialectic Reasoning Argumentations', 'https://drive.google.com/file/d/1Z7XLxkUqGd6O8Yo-Qq2Lk7eYK5fDge9d/view?usp=sharing'],
      ['SARA: Selective and Adaptive Retrieval-augmented Generation with Context Compression', 'https://drive.google.com/file/d/1FoLeFtN8atoW59rsR3FuAcwWGEKIs59K/view?usp=sharing'],
      ['MiniRAG: A Lightweight RAG system with Small Language Models', 'https://drive.google.com/file/d/15ShyaTcVyvJOVnmGjeehWhEXVaYDqD48/view?usp=sharing'],
      ['RAGGED: Towards Informed Design of Scalable and Stable RAG Systems', 'https://drive.google.com/file/d/1yLIn4UHIHitMahsOc5-ALgCZIXtiPDVV/view?usp=sharing'],
      ['C-3PO: Compact Plug-and-Play Proxy Optimization to Achieve Human-like Retrieval-Augmented Generation', 'https://drive.google.com/file/d/1dfpnISEhf9tbMX1B4MWdrW4gwVjYww6_/view?usp=sharing'],
      ['From Complex to Atomic: Enhancing Augmented Generation via Knowledge-Aware Dual Rewriting and Reasoning', 'https://drive.google.com/file/d/1U_u7jOK9RK3CwJmGVgJF07_NJ6Rrfbe9/view?usp=sharing']
    ],
    'Large language models': [
      ['Large Language and Reasoning Models are Shallow Disjunctive Reasoners', 'https://drive.google.com/file/d/1KCTUeFWuAGs2uHcOFmTlhCJrmKLEZT9D/view?usp=sharing'],
      ['Chain-of-Reasoning: Towards Unified Mathematical Reasoning in Large Language Models via a Multi-Paradigm Perspective', 'https://drive.google.com/file/d/1RS4XKVv6tbEM8GZji4HW8K-McpxewwtU/view?usp=sharing'],
      ['SoftCoT: Soft Chain-of-Thought for Efficient Reasoning with LLMs', 'https://drive.google.com/file/d/12KEIJeC3jUhJ_srML2VUaB-zc2isSxN0/view?usp=sharing'],
      ['Tracing and Dissecting How LLMs Recall Factual Knowledge for Real World Questions', 'https://drive.google.com/file/d/16czx5hxd31vXtFn6jcP6op0Hl4wx9pGd/view?usp=sharing'],
      ['Can Large Language Models Detect Errors in Long Chain-of-Thought Reasoning?', 'https://drive.google.com/file/d/1iRX878BlARGUWk9pWqBRmG50q6W2oMd0/view?usp=sharing'],
      ['InductionBench: LLMs Fail in the Simplest Complexity Class', 'https://drive.google.com/file/d/1UPdp9vq0cmwnwL7zSTn3Huhp8rcjb9WO/view?usp=sharing'],
      ['(How) Do Language Models Track State?', 'https://drive.google.com/file/d/1AwzdZBtrQ_o_fNTK_w-80yQq0Wijpm_g/view?usp=sharing'],
      ['How Much Do LLMs Hallucinate across Languages? On Realistic Multilingual Estimation of LLM Hallucination', 'https://drive.google.com/file/d/1N6Wy8Nxl_hgX_68ASDvOZnjsh0jPHMnI/view?usp=sharing'],
      ['LogicTree: Structured Proof Exploration for Coherent and Rigorous Logical Reasoning with Large Language Models', 'https://drive.google.com/file/d/1gGyFvtCN2tyrjg5Rk6_dEAum0X7lqk-G/view?usp=sharing']
    ]
  };

  function reading() {
    var topics = TOPICS.map(function (t, i) {
      var folderUrl = PAPER_FOLDERS[t[0]];
      var list = PAPER_LISTS[t[0]];
      var action = list
        ? '<span class="mono muted" style="font-size:12px">' + list.length + ' papers</span>'
        : '<a class="todo" href="' + esc(folderUrl) + '" target="_blank" rel="noopener noreferrer">View Papers ↗</a>';
      var base = (BASE_PAPERS[t[0]] || []).map(function (p) {
        return '<div class="base-paper"><span class="k">Base paper</span><a href="' + esc(p[1]) + '" target="_blank" rel="noopener noreferrer">' + esc(p[0]) + ' ↗</a><span class="m">' + esc(p[2]) + '</span></div>';
      }).join('');
      var papers = base + (list
        ? '<ol class="paper-list">' + list.map(function (p) {
            return '<li><a href="' + esc(p[1]) + '" target="_blank" rel="noopener noreferrer">' + esc(p[0]) + ' ↗</a></li>';
          }).join('') + '</ol>'
        : '');

      return '<div class="topic-row">' +
        '<div class="row" style="gap:14px;min-width:0">' +
        '<span class="mono" style="flex:none;font-size:12px;font-weight:500;color:#a1a1aa">' +
        pad(i + 1) +
        '</span>' +
        '<span class="stack g3">' +
        '<span style="font-size:15px;font-weight:500">' +
        esc(t[0]) +
        '</span>' +
        '<span class="mono muted" style="font-size:12px">' +
        'Lectures ' + pad(t[1]) + '–' + pad(t[2]) +
        '</span>' +
        '</span>' +
        '</div>' +
        action +
        papers +
        '</div>';
    }).join('');
    return '<div class="stack g36"><div class="stack g10"><span class="eyebrow">Resources</span><h1 class="h1">Reading list</h1><p class="lede">Curated papers, links only. Target 40–50 papers from top AI venues, 2025–2026, matching class topics.</p></div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:12px">' +
      '<div class="card read-card"><b>Links only</b><span>Do not commit paper PDFs (copyright).</span></div>' +
      '<div class="card read-card"><b>Sources</b><span class="row wrap g6"><a href="https://arxiv.org/">arXiv</a><span class="dash">·</span><a href="https://aclanthology.org/">ACL Anthology</a><span class="dash">·</span><a href="https://openaccess.thecvf.com/">CVF Open Access</a></span></div>' +
      '<div class="card read-card"><b>Venues</b><span>CVPR, ICCV, ICML, NeurIPS, ACL, EMNLP · 2025–2026</span></div></div>' +
      '<section class="stack g16"><h2 class="h2">By topic</h2><div class="card hid">' + topics + '</div></section></div>';
  }

  function pubs() {
    var tabs = PUB_TABS.map(function (l) { return '<button class="reset' + (state.pubTab === l ? ' on' : '') + '" data-act="pub:' + l + '">' + l + '</button>'; }).join('');
    return '<div class="stack g32"><div class="stack g10"><span class="eyebrow">From this course</span><h1 class="h1">Publications</h1><p class="lede">Research published by students from this course — work that started as a course project or paper survey and went on to a conference or journal.</p></div>' +
      '<div class="between wrap"><div class="seg">' + tabs + '</div><a class="btn btn-out noul" href="' + GITHUB + '">Submit a publication <span style="color:#a1a1aa">↗</span></a></div>' +
      '<div class="empty"><span class="ico"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg></span>' +
      '<span style="font-size:15px;font-weight:500">No publications yet' + (state.pubTab !== 'All' ? ' in ' + state.pubTab : '') + '</span><span class="muted" style="font-size:13px;max-width:30em">Student papers from this course will appear here with title, authors, venue and year.</span></div></div>';
  }

  var VIEW = { home: home, info: info, lectures: lectures, lecture: lecture, materials: materials, team: team, project: project, survey: survey, reading: reading, pubs: pubs };

  function modal() {
    if (state.modal === null) return '';
    var p = PARTS[state.modal], i = state.modal;
    return '<div class="mdl-scrim" data-act="scrim"><div class="mdl" role="dialog" aria-modal="true" aria-label="' + esc(p[0]) + '" style="--c:' + SHADES[i] + '">' +
      '<button class="reset mdl-x" data-act="closeModal" aria-label="Close"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></button>' +
      '<span class="ev-k">' + p[1] + ' marks · ' + esc(WHEN[i]) + '</span><h3 class="mdl-t">' + esc(p[0]) + '</h3><p class="mdl-s">' + esc(p[2]) + '</p>' +
      '<ul>' + p[3].map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul></div></div>';
  }


  function render() {
    document.body.style.overflow = state.drawer || state.modal !== null ? 'hidden' : '';
    root.innerHTML = '<div class="shell"><div class="scrim' + (state.drawer ? ' on' : '') + '" data-act="closeDrawer"></div>' + sidebar() +
      '<div class="frame">' + header() + '<main>' + VIEW[state.page]() + '</main>' +
      '<footer class="foot"><div><span>Advanced Artificial Intelligence · United International University</span></div></footer></div></div>' + modal();
    document.title = (state.page === 'lecture' ? 'Lecture ' + pad(state.lec) : PAGES[state.page][1]) + ' | Advanced AI';
  }

  root.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var a = el.getAttribute('data-act'), i = a.indexOf(':'), k = i < 0 ? a : a.slice(0, i), v = i < 0 ? '' : a.slice(i + 1);
    if (k === 'go') go(v);
    else if (k === 'lec') go('lecture', clamp(parseInt(v, 10)));
    else if (k === 'filter') { state.filter = v; render(); }
    else if (k === 'sp') { state.spTab = v; render(); }
    else if (k === 'pub') { state.pubTab = v; render(); }
    else if (k === 'acc') { var n = parseInt(v, 10), p = state.open.indexOf(n); if (p > -1) state.open.splice(p, 1); else state.open.push(n); render(); }
    else if (k === 'toggleSide') {
      if (isMobile()) state.drawer = !state.drawer;
      else { state.sidebar = !state.sidebar; try { localStorage.setItem(SIDE_KEY, state.sidebar ? '1' : '0'); } catch (x) { } }
      render();
    }
    else if (k === 'modal') { state.modal = parseInt(v, 10); render(); }
    else if (k === 'scrim') { if (e.target === el) { state.modal = null; render(); } }
    else if (k === 'closeModal') { state.modal = null; render(); }
    else if (k === 'closeDrawer') { state.drawer = false; render(); }
    else if (k === 'toggleLecs') { state.lecList = !state.lecList; render(); }
  });
  // Assessment chart: hover a segment or row to highlight it and dim the rest.
  function chartHl(card, idx) {
    card.classList.toggle('hl', idx !== null);
    card.querySelectorAll('[data-i]').forEach(function (el) { el.classList.toggle('is-hl', idx !== null && el.getAttribute('data-i') === idx); });
  }
  root.addEventListener('mouseover', function (e) {
    var card = e.target.closest('.ch-card'); if (!card) return;
    var it = e.target.closest('[data-i]');
    chartHl(card, it ? it.getAttribute('data-i') : null);
  });
  root.addEventListener('mouseout', function (e) {
    var card = e.target.closest('.ch-card');
    if (card && !(e.relatedTarget && card.contains(e.relatedTarget))) chartHl(card, null);
  });
  window.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('at')) { e.preventDefault(); e.target.click(); return; } if (e.key === 'Escape' && state.modal !== null) { state.modal = null; render(); } else if (e.key === 'Escape' && state.drawer) { state.drawer = false; render(); } });
  window.addEventListener('resize', function () { if (state.drawer && !isMobile()) { state.drawer = false; render(); } });
  window.addEventListener('popstate', function () { parseHash(); render(); });
  parseHash();
  render();
})();
