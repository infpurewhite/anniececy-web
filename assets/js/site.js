/**
 * Language, theme and menu for the home page.
 *
 * Spanish is the text already in index.html. English is the dictionary below,
 * under the same data-i18n keys. tests/site.test.mjs checks that they match.
 */
(function () {
  'use strict';

  const EN = {
    'meta.title': 'Annie Cecy Espinoza Arispe | PhD researcher, QHSE lead and industrial engineer',
    'meta.description': 'Annie Cecy Espinoza Arispe: industrial engineer, MSc (University of Birmingham) and PhD researcher in road infrastructure decarbonisation and QHSE systems.',
    'skip': 'Skip to content',
    'nav.menu': 'Menu',
    'nav.label': 'Sections',
    'nav.research': 'Research',
    'nav.projects': 'Projects',
    'nav.standards': 'Standards',
    'nav.career': 'Career',
    'nav.contact': 'Contact',
    'lang.label': 'Language',
    'theme.label': 'Dark mode',

    'hero.portrait': 'Portrait of Annie Cecy Espinoza Arispe',
    'hero.role': 'Industrial engineer and PhD researcher in the United Kingdom.',
    'hero.title': 'I measure what roads cost in money, carbon and time.',
    'hero.lede': 'I research how to compare road projects fairly, by the money, carbon and time each one takes. I also bring industry experience in managing safety, quality and the environment, from aviation and energy.',
    'hero.cta.research': 'See the research',
    'hero.cta.contact': 'Get in touch',

    'road.surface': 'Surface course',
    'road.surface.mat': 'Asphalt',
    'road.binder': 'Binder course',
    'road.binder.mat': 'Asphalt',
    'road.base': 'Base',
    'road.base.mat': 'Asphalt',
    'road.subbase': 'Sub-base',
    'road.subbase.mat': 'Unbound aggregate',
    'road.subgrade': 'Subgrade',
    'road.subgrade.mat': 'Existing ground',
    'road.caption': 'A road cut open, not to scale. The materials in each layer that is built are listed in the project documents. The carbon calculation starts with that list.',

    'research.title': 'How I estimate the carbon in a road',
    'research.intro': 'Making asphalt, concrete and steel releases carbon before a road even opens. This is called embodied carbon. I estimate it, then compare it with what the road costs and how long it takes to build.',
    'boq.status': 'Prototype in development',
    'boq.intro': 'Every road project has a long list of its materials and work, called a bill of quantities. boq2carbon is software that reads the list and estimates the carbon released in making the materials.',
    'boq.s1.title': 'Read',
    'boq.s1.body': 'Find each material and its amount in the project files.',
    'boq.s2.title': 'Tidy up',
    'boq.s2.body': 'Give the same name and unit to materials that are described in different ways.',
    'boq.s3.title': 'Look up',
    'boq.s3.body': 'Find how much carbon is typically released in making each material.',
    'boq.s4.title': 'Calculate',
    'boq.s4.body': 'Multiply the two, and keep a link to the original line so that it can be checked.',
    'boq.scope': 'It counts the carbon from making the materials. It does not cover building, using or demolishing the road.',
    'phd.title': 'Cost, carbon and time, compared together',
    'phd.status': 'Doctoral research in progress',
    'phd.body': 'I study how to look at overspending, delays and carbon together, and how far such comparisons can be trusted. The aim is to support better decisions early in the design of a road.',

    'more': 'Details for specialists',
    'spec.scope': 'Scope',
    'spec.scope.body': 'Product-stage embodied carbon, modules A1–A3: raw materials, transport to the factory and manufacturing.',
    'spec.factors': 'Carbon factors',
    'spec.factors.body': 'Inventory of Carbon and Energy (ICE Database).',
    'spec.tool': 'Tool',
    'spec.tool.body': 'Modular Python pipeline that reads bills of quantities in PDF files or spreadsheets, standardises units with a data dictionary and leaves an auditable trail.',
    'spec.methods': 'Methods',
    'spec.methods.body': 'Systematic reviews that follow PRISMA, and predictive models for the early design stages.',

    'projects.title': 'Open tools for food and health',
    'projects.intro': 'Free web projects in Spanish and English that bring data and evidence to more people.',
    'andean.status': 'Prototype with open data',
    'andean.title': 'Andean Crops Nutrient Explorer',
    'andean.body': 'Compare 140 Andean and Amazonian foods, introduced crops included, all 140 of them with nutrient data. Every value shows its source and how far it has been checked.',
    'andean.go': 'Open the explorer',
    'phase.status': 'Published',
    'phase.title': 'In Phase: a menstrual cycle guide',
    'phase.body': 'Explains the cycle phase by phase for all ages, with a 3D model and a quiz. Every tip shows how strong its evidence is. Not medical advice.',
    'phase.go': 'Open the guide',
    'plato.status': 'Prototype, awaiting nutritionist review',
    'plato.body': 'Build a plate from Andean foods and compare its energy, protein, fibre, iron and calcium with FAO and WHO reference values. Not dietary advice.',
    'plato.go': 'Open the game',
    'pacha.status': 'Published',
    'pacha.title': 'Pachamama Explorers',
    'pacha.body': 'An adventure game from the Amazon to the high Andes, with short lessons on 21 South American foods. Not dietary advice.',
    'pacha.go': 'Play online',
    'projects.credits': 'Credits and licences for the food photographs are listed inside each tool.',

    'std.title': 'Standards I work with',
    'std.intro': 'Standards are shared rules for doing a job well. I help organisations to put them in place, check them and improve how they work.',
    'std.col1': 'Standard',
    'std.col2': 'The question it asks',
    'std.col3': 'What I do',
    'std.r1.area': 'Quality and processes',
    'std.r1.use': 'Set clear steps for important work, check it regularly and keep improving it.',
    'std.r2.area': 'Environmental management',
    'std.r2.use': 'Identify the impacts, cut waste and make sure the law is followed.',
    'std.r3.area': 'Occupational health and safety',
    'std.r3.use': 'Spot dangers, find out why accidents happen and manage the safety of contractors.',
    'std.r4.area': 'Infrastructure carbon',
    'std.r4.use': 'Estimate the carbon in construction materials, as a starting point for reducing it.',
    'std.r1.q': 'Is the work done right every time?',
    'std.r2.q': 'How does the work affect the environment?',
    'std.r3.q': 'Does everyone go home safe?',
    'std.r4.q': 'How can we build with less carbon?',
    'std.d1': 'Standardising critical processes, statistical process control, internal and external audits, and continuous improvement (Lean, Six Sigma).',
    'std.d2': 'Environmental aspect registers, waste control and legal compliance in energy and infrastructure.',
    'std.d3': 'Hazard identification and risk assessment (HIRA), root cause analysis, contractor management, and operational safety in aviation and industry.',
    'std.d4': 'Product-stage embodied carbon (A1–A3) using ICE Database factors, and baselines for civil engineering works.',
    'tools.risk': 'Risk methods',
    'tools.risk.list': 'Bowtie, HIRA, root cause analysis',
    'tools.data': 'Data and machine learning',
    'tools.cloud': 'Deployment',

    'career.title': 'Career',
    'career.c1.when': 'Present, United Kingdom',
    'career.c1.role': 'Doctoral researcher (PhD) in road infrastructure decarbonisation',
    'career.c1.body': 'Methods and software to compare the cost, time and embodied carbon of transport projects.',
    'career.c2.when': 'Postgraduate, United Kingdom',
    'career.c2.role': 'Master of Science (MSc) with Merit, University of Birmingham',
    'career.c2.body': 'Engineering management, complex systems, risk analysis and industrial sustainability.',
    'career.c3.when': 'Industry, aviation and energy',
    'career.c3.role': 'Industrial engineer and lead in quality, health, safety and environment (QHSE)',
    'career.c3.body': 'Legal compliance, audits against ISO 9001, 14001 and 45001, risk management and process improvement in critical operations.',

    'contact.title': 'Let’s talk',
    'contact.body': 'I am available for research partnerships, advice and audits on ISO management systems, and carbon analysis for infrastructure. Write to me in English or Spanish.',
    'contact.linkedin': 'Message me on LinkedIn',
    'contact.github': 'View my GitHub',
    'footer.rights': '© 2026 Annie Cecy Espinoza Arispe. All rights reserved.',
    'footer.top': 'Back to top'
  };

  const root = document.documentElement;
  const description = document.querySelector('meta[name="description"]');
  const themeButton = document.getElementById('theme-toggle');
  const menuButton = document.getElementById('menu-button');
  const nav = document.getElementById('site-nav');

  /** localStorage throws when the browser blocks it; the page works without it. */
  function read(key) {
    try { return localStorage.getItem(key); } catch (error) { return null; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, value); } catch (error) { /* not remembered */ }
  }

  /* Language ------------------------------------------------------------- */

  // Each entry can show one piece of text: [key, setter, Spanish original].
  const slots = [
    ['meta.title', (text) => { document.title = text; }, document.title],
    ['meta.description', (text) => { description.content = text; }, description.content]
  ];
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    slots.push([el.dataset.i18n, (text) => { el.textContent = text; }, el.textContent]);
  });
  document.querySelectorAll('[data-i18n-label]').forEach((el) => {
    slots.push([el.dataset.i18nLabel, (text) => el.setAttribute('aria-label', text), el.getAttribute('aria-label')]);
  });
  document.querySelectorAll('[data-i18n-alt]').forEach((el) => {
    slots.push([el.dataset.i18nAlt, (text) => { el.alt = text; }, el.alt]);
  });

  const languageButtons = document.querySelectorAll('[data-lang]');
  const shots = document.querySelectorAll('[data-shot]');
  const projectLinks = document.querySelectorAll('.project a');

  function setLanguage(lang) {
    root.lang = lang;
    slots.forEach(([key, set, spanish]) => set(lang === 'en' ? EN[key] || spanish : spanish));
    languageButtons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.lang === lang));
    });
    shots.forEach((img) => {
      const src = `assets/img/${img.dataset.shot}-${lang}.webp`;
      if (img.getAttribute('src') !== src) img.src = src;
    });
    // Open each project in the language the visitor is reading.
    projectLinks.forEach((link) => { link.search = `?lang=${lang}`; });
  }

  function firstLanguage() {
    const asked = new URLSearchParams(location.search).get('lang') || read('annie_lang');
    if (asked === 'es' || asked === 'en') return asked;
    return (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en';
  }

  languageButtons.forEach((button) => {
    button.addEventListener('click', () => {
      setLanguage(button.dataset.lang);
      write('annie_lang', button.dataset.lang);
    });
  });
  setLanguage(firstLanguage());

  /* Theme ---------------------------------------------------------------- */

  function showTheme() {
    themeButton.setAttribute('aria-pressed', String(root.classList.contains('dark')));
  }
  themeButton.addEventListener('click', () => {
    root.classList.toggle('dark');
    write('annie_theme', root.classList.contains('dark') ? 'dark' : 'light');
    showTheme();
  });
  showTheme();

  /* Menu on small screens ------------------------------------------------ */

  function setMenu(open) {
    menuButton.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  }
  menuButton.addEventListener('click', () => {
    setMenu(menuButton.getAttribute('aria-expanded') !== 'true');
  });
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menuButton.focus();
    }
  });

  /* Portrait: discourage casual saving ----------------------------------- */

  const portrait = document.getElementById('portrait');
  portrait.addEventListener('contextmenu', (event) => event.preventDefault());
  portrait.addEventListener('dragstart', (event) => event.preventDefault());
})();
