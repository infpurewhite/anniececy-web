/**
 * Language, theme and menu for the home page.
 * English is read from index.html, so each English text is written only once.
 */
(function () {
  'use strict';

  const ES = {
    title: 'Annie Cecy Espinoza Arispe | Carreteras con menos carbono, trabajo más seguro',
    description:
      'Annie Cecy Espinoza Arispe es ingeniera industrial e investigadora doctoral en el Reino Unido. Trabaja en carreteras con menos carbono, seguridad laboral y proyectos web educativos gratuitos.',
    skip: 'Ir al contenido',
    'nav.label': 'Principal',
    'nav.research': 'Investigación',
    'nav.projects': 'Proyectos',
    'nav.standards': 'Normas',
    'nav.experience': 'Experiencia',
    'nav.contact': 'Contacto',
    theme: 'Tema oscuro',
    menu: 'Menú',
    portrait: 'Retrato de Annie',
    'hero.role': 'Ingeniera industrial e investigadora doctoral, Reino Unido',
    'hero.title1': 'Carreteras con menos carbono.',
    'hero.title2': 'Trabajo más seguro y mejor gestionado.',
    'hero.lead':
      'Investigo cómo construir carreteras con menos carbono. También he liderado la gestión de seguridad, calidad y medio ambiente en aviación y energía, y creo proyectos web gratuitos sobre alimentación y salud.',
    'hero.contact': 'Contáctame',
    'hero.projects': 'Prueba los proyectos',
    'sign.label': 'Adónde ir en esta página',
    'sign.research': 'Carreteras con menos carbono',
    'sign.projects': 'Proyectos de alimentación y salud',
    'sign.free': 'Gratis',
    'sign.standards': 'Seguridad, calidad, ambiente',
    'areas.title': 'Qué hago',
    'areas.a1.title': 'Medir el carbono de las carreteras',
    'areas.a1.body':
      'Estudio cuánto carbono supone construir una carretera y cómo se relaciona con su costo y su plazo.',
    'areas.a1.detail': 'Carbono embebido, PAS 2080, revisión sistemática',
    'areas.a2.title': 'Lograr un trabajo seguro y fiable',
    'areas.a2.body':
      'Implemento, audito y mejoro los sistemas con los que las organizaciones protegen a las personas, la calidad y el medio ambiente.',
    'areas.a2.detail': 'ISO 9001, ISO 14001, ISO 45001, análisis de riesgos',
    'areas.a3.title': 'Convertir documentos en datos útiles',
    'areas.a3.body':
      'Escribo software que lee documentos técnicos extensos y los convierte en cifras que se pueden comprobar y usar.',
    'areas.a3.detail': 'Python, procesamiento del lenguaje, aprendizaje automático, Google Cloud',
    'research.title': 'Mi doctorado: comparar carreteras por costo, carbono y plazo',
    'research.lead':
      'Fabricar asfalto, concreto y acero libera carbono antes de que la carretera se abra. Se llama carbono embebido. Lo analizo junto con el costo y el plazo, para poder comparar los proyectos de forma justa.',
    'research.s1.title': 'Leer la lista',
    'research.s1.body':
      'Cada obra vial tiene un presupuesto de obra: una larga lista de sus materiales y trabajos.',
    'research.s2.title': 'Identificar cada material',
    'research.s2.body':
      'Un mismo material se describe de muchas formas; el software ayuda a reconocerlo.',
    'research.s3.title': 'Buscar su carbono',
    'research.s3.body':
      'Una base de datos pública indica el carbono que suele liberarse al fabricar cada material.',
    'research.s4.title': 'Comparar proyectos',
    'research.s4.body': 'El total de carbono se puede ver junto al costo y la duración de la obra.',
    'research.status':
      'Esta investigación está en curso. El software que realiza estos pasos, boq2carbon, es un prototipo.',
    'research.more': 'Detalles para especialistas',
    'research.d1.term': 'Límite del sistema',
    'research.d1.body': 'Solo la etapa de producto (módulos A1–A3).',
    'research.d2.term': 'Factores de carbono',
    'research.d2.body': 'Inventory of Carbon and Energy (base de datos ICE).',
    'research.d3.term': 'Marco',
    'research.d3.body': 'PAS 2080, gestión del carbono en edificios e infraestructura.',
    'research.d4.term': 'Revisión de evidencia',
    'research.d4.body': 'Revisión sistemática de la literatura según PRISMA.',
    'research.d5.body':
      'Programa en Python que lee presupuestos de obra (PDF y hojas de cálculo), normaliza las unidades con un diccionario de datos y asigna a cada partida un factor de carbono, para que cada cifra se pueda rastrear.',
    'projects.title': 'Proyectos gratuitos para explorar',
    'projects.lead': 'Se abren en el navegador, en español e inglés, y no necesitan una cuenta.',
    'projects.p1.title': 'En fase: tu ciclo, fácil de entender',
    'projects.p1.body':
      'Una guía del ciclo menstrual para todas las edades: qué pasa en cada parte, qué puede ayudar y cuándo pedir ayuda. Incluye un modelo 3D y fuentes numeradas.',
    'projects.p1.note': 'Información general, no un consejo médico.',
    'projects.p1.alt': 'Página de inicio de En fase, con las cuatro partes del ciclo',
    'projects.p2.title': 'Exploradores de la Pachamama: un juego de aventura y alimentos',
    'projects.p2.body':
      'Corre y salta desde la Amazonía hasta lo alto de los Andes, descubre 13 alimentos sudamericanos y aprende sobre cada uno en una lección corta.',
    'projects.p2.note': 'Para aprender; no es un consejo dietético ni médico.',
    'projects.p2.alt': 'Pantalla de inicio de Exploradores de la Pachamama, con un oso y una llama para elegir',
    'projects.p3.title': 'Plato Andino: arma un plato equilibrado',
    'projects.p3.body':
      'Elige alimentos andinos para una comida y mira su puntaje en energía, proteína, fibra, hierro y calcio.',
    'projects.p3.note':
      'Prototipo aún sin revisión de nutricionista. No es un consejo dietético ni médico.',
    'projects.p3.alt': 'Plato Andino, con un plato vacío y fotos de alimentos andinos para añadir',
    'projects.p4.title': 'Explorador de cultivos andinos: datos abiertos',
    'projects.p4.body':
      'Consulta y compara los nutrientes de 57 cultivos, de la quinua al camu camu. Cada valor muestra su fuente y su nivel de verificación.',
    'projects.p4.note': 'Prototipo. Los datos aún se están verificando.',
    'projects.p4.alt': 'Explorador de cultivos andinos, con filtros de búsqueda sobre fotos de cultivos',
    'standards.title': 'Las normas con las que trabajo',
    'standards.lead':
      'Las normas son reglas compartidas para hacer bien un trabajo. Cada una responde a una pregunta sencilla.',
    'standards.s1.q': '¿Todos vuelven a casa sanos y salvos?',
    'standards.s1.a':
      'Identificar peligros, evaluar riesgos, entender por qué ocurren los incidentes y gestionar la seguridad de los contratistas.',
    'standards.s2.q': '¿El trabajo sale bien siempre?',
    'standards.s2.a':
      'Procesos claros, control estadístico, auditorías internas y externas, y mejora continua (Lean, Six Sigma).',
    'standards.s3.q': '¿Cómo afecta el trabajo al medio ambiente?',
    'standards.s3.a': 'Identificar impactos ambientales, reducir residuos y cumplir la ley.',
    'standards.s4.q': '¿Cómo construir con menos carbono?',
    'standards.s4.a':
      'Medir el carbono de los materiales de construcción, como punto de partida para reducirlo.',
    'experience.title': 'Experiencia y formación',
    'experience.e1.when': 'Actualidad, Reino Unido',
    'experience.e1.title': 'Investigadora doctoral, descarbonización de infraestructura vial',
    'experience.e1.body':
      'Desarrollo métodos y software para comparar el costo, el plazo y el carbono embebido de proyectos de transporte.',
    'experience.e2.when': 'Reino Unido',
    'experience.e2.title': 'Maestría en Ciencias (MSc), University of Birmingham',
    'experience.e2.body':
      'Gestión de ingeniería, sistemas complejos, riesgos y sostenibilidad industrial.',
    'experience.e3.when': 'Aviación y energía',
    'experience.e3.title': 'Ingeniera industrial y líder en calidad, salud, seguridad y medio ambiente',
    'experience.e3.body':
      'Lideré el cumplimiento legal, auditorías según tres normas ISO, la gestión de riesgos operacionales y la mejora de procesos.',
    'contact.title': 'Conversemos',
    'contact.lead':
      'Estoy abierta a colaboraciones de investigación, consultoría y auditorías de sistemas de gestión ISO, y trabajos con datos de carbono. Escríbeme en español o inglés.',
    'contact.linkedin': 'Escríbeme por LinkedIn',
    'contact.github': 'Mira mi código en GitHub',
    footer: '© 2026 Annie Cecy Espinoza Arispe. Todos los derechos reservados.',
  };

  const root = document.documentElement;
  const byId = (id) => document.getElementById(id);

  /** Storage can be blocked (private windows); the page works without it. */
  const store = {
    get(key) {
      try { return localStorage.getItem(key); } catch { return null; }
    },
    set(key, value) {
      try { localStorage.setItem(key, value); } catch { /* not remembered */ }
    },
  };

  // --- Language ---------------------------------------------------------------
  /** Every translated spot: how to write it, its key and its English text. */
  const spots = [];
  const collect = (attribute, read, write) => {
    for (const el of document.querySelectorAll(`[${attribute}]`)) {
      spots.push({ key: el.getAttribute(attribute), en: read(el), write: (text) => write(el, text) });
    }
  };
  collect('data-i18n', (el) => el.textContent, (el, text) => { el.textContent = text; });
  for (const [attribute, target] of [['data-i18n-alt', 'alt'], ['data-i18n-label', 'aria-label']]) {
    collect(attribute, (el) => el.getAttribute(target), (el, text) => el.setAttribute(target, text));
  }
  const description = document.querySelector('meta[name="description"]');
  spots.push({ key: 'title', en: document.title, write: (text) => { document.title = text; } });
  spots.push({ key: 'description', en: description.content, write: (text) => { description.content = text; } });

  const langToggle = byId('lang-toggle');
  const projectLinks = [...document.querySelectorAll('a[data-keep-lang]')].map((a) => [a, a.getAttribute('href')]);

  function applyLanguage(lang) {
    root.lang = lang;
    for (const spot of spots) spot.write(lang === 'es' ? ES[spot.key] ?? spot.en : spot.en);
    for (const [a, href] of projectLinks) a.setAttribute('href', `${href}?lang=${lang}`);
    // The button names the other language, in that language.
    langToggle.textContent = lang === 'es' ? 'English' : 'Español';
    langToggle.lang = lang === 'es' ? 'en' : 'es';
  }

  /** The link's ?lang= wins, then an earlier choice, then the browser's language. */
  function firstLanguage() {
    const isKnown = (lang) => lang === 'en' || lang === 'es';
    const wanted = [new URLSearchParams(location.search).get('lang'), store.get('annie_lang')].find(isKnown);
    if (wanted) return wanted;
    const preferred = (navigator.languages ?? [navigator.language]).map((l) => String(l).slice(0, 2).toLowerCase());
    return preferred.find(isKnown) ?? 'en';
  }

  applyLanguage(firstLanguage());
  langToggle.hidden = false;
  langToggle.addEventListener('click', () => {
    const lang = root.lang === 'es' ? 'en' : 'es';
    applyLanguage(lang);
    store.set('annie_lang', lang);
    // Keep a shared or reloaded ?lang= link in step with the choice.
    const url = new URL(location.href);
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', lang);
      history.replaceState(null, '', url);
    }
  });

  // --- Theme --------------------------------------------------------------------
  const themeToggle = byId('theme-toggle');
  const showTheme = (theme) => {
    root.dataset.theme = theme;
    themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
  };
  showTheme(root.dataset.theme);
  themeToggle.hidden = false;
  themeToggle.addEventListener('click', () => {
    const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    showTheme(theme);
    store.set('annie_theme', theme);
  });

  // --- Menu on small screens ------------------------------------------------------
  const menuToggle = byId('menu-toggle');
  const nav = byId('site-nav');
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
  };
  menuToggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menuToggle.focus();
    }
  });
})();
