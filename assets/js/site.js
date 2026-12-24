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
    'hero.role': 'Industrial engineer, MSc. PhD researcher and QHSE lead in the United Kingdom.',
    'hero.title': 'I measure what roads cost in money, carbon and time.',
    'hero.lede': 'My doctoral research aims to turn highway bills of quantities into embodied-carbon estimates, so that projects can be compared on the same terms. It builds on industry experience with ISO quality, environmental and safety systems in aviation and energy.',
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
    'road.caption': 'A flexible road pavement, not to scale. Each layer that is built appears in the bill of quantities as items with a quantity and a unit: the carbon calculation starts there.',

    'research.title': 'From a bill of quantities to a carbon figure',
    'research.intro': 'Two connected strands: a tool that estimates the carbon in materials, and a thesis that compares it with cost and time.',
    'boq.status': 'Prototype in development',
    'boq.intro': 'A modular Python tool that reads construction bills of quantities and estimates the embodied carbon of their materials, leaving a trail that can be audited.',
    'boq.s1.title': 'Read',
    'boq.s1.body': 'Extract each item, quantity and unit from PDF files or spreadsheets.',
    'boq.s2.title': 'Standardise',
    'boq.s2.body': 'Bring descriptions and units into line with a data dictionary.',
    'boq.s3.title': 'Match',
    'boq.s3.body': 'Link each material to a factor in the ICE Database.',
    'boq.s4.title': 'Calculate',
    'boq.s4.body': 'Multiply quantity by factor and keep the link to the original item.',
    'boq.scope': 'Scope: modules A1–A3, which are raw materials, transport to the factory and manufacturing. Construction, use and end of life are not included.',
    'phd.title': 'Cost, carbon and time, compared together',
    'phd.status': 'Doctoral research in progress',
    'phd.body': 'I study how to assess cost overruns, delays and carbon intensity in road projects at the same time, and how reliable those comparisons are. The work combines systematic reviews that follow PRISMA with predictive models to support decisions early in design.',

    'projects.title': 'Open tools for food and health',
    'projects.intro': 'Free web projects in Spanish and English that bring data and evidence to more people.',
    'andean.status': 'Prototype with open data',
    'andean.title': 'Andean Crops Nutrient Explorer',
    'andean.body': '57 Andean and Amazonian foods, 55 of them with nutrient composition. Every value shows its source, the state of the food and how far it has been verified. Compare foods by dry matter or per 100 kcal.',
    'andean.go': 'Open the explorer',
    'phase.status': 'Published',
    'phase.title': 'In Phase: a menstrual cycle guide',
    'phase.body': 'Explains the cycle phase by phase for all ages, with a 3D model and a quiz. Every tip shows how strong its evidence is. Not medical advice.',
    'phase.go': 'Open the guide',
    'plato.status': 'Prototype, awaiting nutritionist review',
    'plato.body': 'A game about building a plate from Andean foods and checking its energy, protein, fibre, iron and calcium against FAO/WHO reference intakes. Not dietary advice.',
    'plato.go': 'Open the game',
    'pacha.status': 'Published',
    'pacha.title': 'Pachamama Explorers',
    'pacha.body': 'A platform adventure from the Amazon to the Altiplano, with short lessons and spaced practice on 13 South American foods. Not dietary advice.',
    'pacha.go': 'Play online',
    'projects.credits': 'Credits and licences for the food photographs are listed inside each tool.',

    'std.title': 'Standards I work with',
    'std.intro': 'Design, auditing and improvement of integrated management systems in safety-critical sectors, and carbon accounting for infrastructure.',
    'std.col1': 'Standard',
    'std.col2': 'Area',
    'std.col3': 'How I apply it',
    'std.r1.area': 'Quality and processes',
    'std.r1.use': 'Standardising critical processes, statistical process control, internal and external audits, and continuous improvement (Lean, Six Sigma).',
    'std.r2.area': 'Environmental management',
    'std.r2.use': 'Environmental aspect registers, waste control and legal compliance in energy and infrastructure.',
    'std.r3.area': 'Occupational health and safety',
    'std.r3.use': 'Hazard identification and risk assessment (HIRA), root cause analysis, contractor management, and operational safety in aviation and industry.',
    'std.r4.area': 'Infrastructure carbon',
    'std.r4.use': 'Product-stage embodied carbon (A1–A3) using ICE Database factors, and baselines for civil engineering works.',
    'tools.risk': 'Risk and improvement',
    'tools.risk.list': 'Bowtie, HIRA, root cause analysis, Lean, Six Sigma',
    'tools.data': 'Data and machine learning',
    'tools.cloud': 'Deployment',

    'career.title': 'Career',
    'career.c1.when': 'Present, United Kingdom',
    'career.c1.role': 'Doctoral researcher (PhD) in road infrastructure decarbonisation',
    'career.c1.body': 'Empirical models and computational tools to assess the cost, time and embodied carbon of transport projects together.',
    'career.c2.when': 'Postgraduate, United Kingdom',
    'career.c2.role': 'Master of Science (MSc) with Merit, University of Birmingham',
    'career.c2.body': 'Engineering management, optimisation of complex systems, risk analysis and industrial sustainability.',
    'career.c3.when': 'Industry, aviation and energy',
    'career.c3.role': 'QHSE systems lead and industrial engineer',
    'career.c3.body': 'Regulatory compliance, audits against ISO 9001, 14001 and 45001, operational risk management and continuous improvement in critical operations.',

    'contact.title': 'Let’s talk',
    'contact.body': 'I am available for research partnerships, ISO management system consultancy, technical audits and infrastructure carbon analysis.',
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
