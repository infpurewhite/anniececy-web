/**
 * Interface languages and message catalogue (English and Spanish).
 * Pure functions only; no DOM or storage access.
 *
 * Dataset text (notes, methods, flags, food descriptions) is curated in
 * English and translated in data/translations/<language>.json; this module
 * holds only the interface text.
 *
 * @module i18n
 */

/** Supported interface languages, default first. */
export const LANGUAGES = Object.freeze(["en", "es"]);

/** Language used when no supported preference is found. */
export const DEFAULT_LANGUAGE = "en";

/** Language in which the dataset's free text is curated. */
export const DATA_LANGUAGE = "en";

/** BCP 47 tags used for the page and for number and name formatting. */
const LOCALES = Object.freeze({ en: "en-GB", es: "es" });

/** Language names in their own language, for the language switch. */
export const LANGUAGE_NAMES = Object.freeze({ en: "English", es: "Español" });

const EN = {
  "meta.title": "Andean Crops Nutrient Composition Explorer",
  "meta.description":
    "Proximate composition, energy, selected minerals and vitamins of Andean crops and Amazonian foods eaten in Bolivia, with food state, source and verification status for every value.",
  "skip.results": "Skip to results",
  "lang.label": "Language",
  "header.eyebrow": "Food composition · Open data",
  "header.title": "Andean Crops Nutrient Composition Explorer",
  "header.lede":
    "Proximate composition, energy, selected minerals and vitamins of Andean crops and of Amazonian foods eaten in Bolivia. Each value shows the state of the food, its source and how far it has been verified.",
  "header.map": "Map: where the crops are recorded in Bolivia (opens in a new tab)",
  "map.metaTitle": "Where the crops are recorded in Bolivia",
  "map.title": "Where the crops are recorded in Bolivia",
  "map.description": "Map of the places in Bolivia where cited sources record the crops of the Andean Crops explorer.",
  "map.lede": "{mapped} of the {total} crops have a location in a cited source, and {national} more are recorded only for Bolivia as a whole. Choose a crop, or select a place on the map.",
  "map.skip": "Skip to the list of places",
  "map.back": "Nutrient composition explorer",
  "map.choose": "Crop",
  "map.label": "Map of Bolivia",
  "map.allCrops": "All crops",
  "map.withLocation": "With a location",
  "map.nationalOnly": "Recorded for Bolivia as a whole",
  "map.nationalHint": "The source records this crop in Bolivia but does not say where, so nothing is marked on the map.",
  "map.withoutLocation": "No location recorded",
  "map.count": "{place}: {count} crops",
  "map.countOne": "{place}: 1 crop",
  "map.page": ", p. {page}",
  "map.none": "No cited source gives a location in Bolivia for this crop yet. This does not mean that it is not grown there.",
  "map.approximate": "(position approximate)",
  "map.showAll": "Show all crops",
  "map.overview": "All places",
  "map.overviewHint": "Number of crops recorded in each place. Open a place to see its crops.",
  "map.key.place": "Town or community",
  "map.key.region": "Region (schematic)",
  "map.key.department": "Department",
  "map.kind.place": "Town or community",
  "map.kind.region": "Region, drawn schematically",
  "map.kind.department": "Department: records and statistics for the department as a whole",
  "map.kind.country": "Records for the country as a whole; the sources give no department",
  "map.area": "{area} ha, {share} % of the national area, 2024–2025",
  "map.shareTitle": "Department's share of the national area, 2024–2025:",
  "map.category": "The statistics count this crop in a combined category: {category}.",
  "map.evidence.grown": "Grown or produced",
  "map.evidence.wild": "Wild or gathered",
  "map.evidence.use": "Eaten or used; growing place not stated",
  "map.readingHeading": "How to read this map",
  "map.reading": "The map shows where a cited source records a crop. Where the national statistics cover a crop, departments are shaded by their share of the cultivated area in 2024–2025 (preliminary figures). An empty area means that no evidence was entered, not that the crop is absent.",
  "map.precision": "Regions are drawn as schematic ovals because the sources name them without boundaries. Departments are shaded whole, although a crop may grow in only part of one.",
  "map.credit": "Department outlines: Natural Earth (public domain). Positions of towns: GeoNames (CC BY 4.0) where available.",
  "summary.label": "Dataset summary",
  "summary.crops": "Crops",
  "summary.withData": "With composition data",
  "summary.values": "Values with a source",
  "summary.references": "Cited references",
  "controls.label": "Search, filter and display options",
  "controls.search": "Search",
  "controls.searchPlaceholder": "Name, species, family or compound",
  "controls.group": "Crop group",
  "controls.region": "Region",
  "controls.origin": "Origin",
  "controls.sort": "Sort by",
  "controls.basis": "Express values",
  "controls.view": "View",
  "controls.sourcedOnly": "Only crops whose values have an identified source",
  "controls.reset": "Reset",
  "status.loading": "Loading dataset…",
  "status.showing": "Showing {count} of {total} crops.",
  "status.showingOne": "Showing {count} of {total} crops.",
  "status.showingQuery": "Showing {count} of {total} crops matching “{query}”.",
  "status.showingQueryOne": "Showing {count} of {total} crops matching “{query}”.",
  "load.fileProtocol":
    "The dataset cannot be loaded from a file:// address. Serve the folder over HTTP (for example, run “npm start”) and open the local address instead.",
  "load.failed": "The dataset could not be loaded: {message}",
  "results.label": "Crop records",
  "methods.heading": "Methods and data quality",
  "methods.levels": "Verification levels",
  "sources.title": "Sources ({count})",
  "sources.methods": "Sources for the methods ({count})",
  "credits.heading": "Photo credits",
  "credits.intro":
    "Photographs are from Wikimedia Commons, resized and converted to WebP. Each keeps its original licence and author.",
  "credits.by": " by {author}, ",
  "credits.via": ", via Wikimedia Commons.",
  "ref.and": "and",
  "ref.availableAt": "Available at:",
  "ref.article": "article",
  "ref.noDate": "n.d.",
  "footer.version": "Dataset version",
  "footer.download": "Download:",
  "footer.csv": "CSV (long format)",
  "footer.code": "Source code",
  "footer.disclaimer":
    "For research and teaching, not dietary or medical advice. Composition varies with genotype, growing environment, processing and analytical method.",

  "basis.as-described": "Per 100 g as described",
  "basis.dry-matter": "Per 100 g dry matter",
  "basis.per-100-kcal": "Per 100 kcal",
  "basisNote.mixed":
    "These foods are in different states (for example dry seeds, dried products, fresh tubers and fresh fruit), so values per 100 g are not like-for-like. Compare on a dry-matter or per-100 kcal basis.",
  "basisNote.dryMatter":
    "Dry-matter values need the water content, which is reported for {withWater} of the {count} crops shown. Other values are shown as “–”.",
  "basisNote.perEnergy":
    "Values per 100 kcal express nutrient density and do not depend on water content. Energy is shown per 100 g as described.",
  "unit.dryMatter": "DM",

  "view.cards": "Cards",
  "view.table": "Table",

  "group.all": "All crop groups",
  "group.pseudocereal": "Pseudocereal",
  "group.cereal": "Cereal",
  "group.grain_legume": "Grain legume",
  "group.oilseed": "Oilseed",
  "group.root_tuber": "Root or tuber crop",
  "group.fruit": "Fruit",
  "group.vegetable": "Vegetable or condiment",
  "group.cyanobacterium": "Cyanobacterium (wild-harvested)",
  "region.all": "All regions",
  "region.andes": "Andes",
  "region.amazonia": "Amazonia",
  "origin.all": "All origins",
  "origin.native": "Native",
  "origin.introduced": "Introduced",
  "origin.unresolved": "Not settled",

  "condition.dry": "Dry",
  "condition.dried": "Dried",
  "condition.fresh": "Fresh",
  "condition.cooked": "Cooked",

  "sort.name": "Name (A–Z)",
  "sort.protein-desc": "Protein (high to low)",
  "sort.fibre-desc": "Dietary fibre (high to low)",
  "sort.fat-desc": "Fat (high to low)",
  "sort.iron-desc": "Iron (high to low)",
  "sort.calcium-desc": "Calcium (high to low)",
  "sort.zinc-desc": "Zinc (high to low)",
  "sort.vitamin-c-desc": "Vitamin C (high to low)",
  "sort.energy-asc": "Energy (low to high)",

  "table.label": "Composition table",
  "table.caption": "Composition of {count} crops, {basis}.",
  "table.captionOne": "Composition of {count} crop, {basis}.",
  "table.crop": "Crop",
  "table.state": "Food state",
  "table.status": "Source status",
  "table.fat": "Fat",
  "table.carbohydrate_total": "Carbohydrate, total",
  "table.fibre": "Fibre",
  "table.vitamin_a_re": "Vit. A (RE)",
  "table.vitamin_a_rae": "Vit. A (RAE)",
  "table.thiamine": "Vit. B1",
  "table.riboflavin": "Vit. B2",
  "table.niacin": "Niacin",
  "table.vitamin_c": "Vit. C",

  "noteKind.bioactive": "Bioactive compounds",
  "noteKind.antinutrient": "Antinutrients and toxicants",
  "noteKind.processing": "Processing",
  "noteKind.context": "Context",
  "card.otherNames": "Other names:",
  "notes.label": "Notes on {name}",
  "note.unchecked": "not yet checked",
  "note.uncheckedTitle": "This statement has not yet been checked against the cited source.",
  "citation.needed": "[citation needed]",

  "badge.verified": "Verified",
  "badge.corroborated": "Source identified",
  "badge.partial": "Partly sourced",
  "badge.unverified": "Source not documented",
  "badge.pending": "Composition pending",

  "level.verified": "Verified",
  "level.corroborated": "Corroborated",
  "level.unverified": "Unverified",

  "match.direct": "Direct: the source describes this crop",
  "match.proxy": "Proxy: the source describes a related food",
  "match.unknown": "Unknown",

  "missing.pending": "Composition pending",
  "missing.notReported": "Not reported",
  "missing.waterDryMatter": "Not applicable on a dry-matter basis",
  "missing.noWater": "Water content not reported, so no dry-matter value",
  "missing.notAvailable": "Not available",
  "missing.otherSource": "Measured on another sample, so shown only per 100 g of food",
  "value.unverified": "Unverified value",
  "value.otherSource": "from another source",
  "metric.per100g": "{label} (per 100 g)",
  "pending.title": "Composition data pending",
  "photo.caption": "Photo: {author} · ",

  "empty.title": "No crops match these filters",
  "empty.body": "Change the search text or crop group, or clear all filters.",
  "empty.clear": "Clear filters",

  "provenance.title": "Provenance",
  "provenance.titleWithChecks": "Provenance and quality checks",
  "provenance.composition": "Composition",
  "provenance.pending": "Pending.",
  "provenance.taxonomy": "Taxonomy",
  "provenance.source": "Source",
  "provenance.otherSource": "† {component}, from another source",
  "provenance.notDocumented": "Not documented (values inherited from version 0.1)",
  "provenance.match": "Food match",
  "provenance.verification": "Verification",
  "provenance.verificationText":
    "{identified} of {total} values with an identified source; {verified} checked against the primary record.",
  "provenance.foodNote": "Food note",

  "checks.heading": "Quality checks",
  "check.energy": "Energy recalculation",
  "check.proximate-sum": "Proximate sum",
  "check.fibre-within-carbohydrate": "Fibre within total carbohydrate",
  "check.macronutrient-total": "Macronutrient total",
  "checkStatus.pass": "Pass",
  "checkStatus.warn": "Review",
  "checkStatus.fail": "Fail",
  "checkStatus.not-applicable": "n/a",
  "checkDetail.energy":
    "Reported {reported} kcal; recalculated {calculated} kcal ({difference}; tolerance ±{tolerance} %).",
  "checkDetail.proximate-sum": "Sum {sum} g/100 g (expected {min}–{max} g).",
  "checkDetail.fibre-within-carbohydrate": "{fibre} g fibre; {carbohydrate} g total carbohydrate.",
  "checkDetail.macronutrient-total": "{total} g/100 g.",
  "checkMissing.energy": "Energy check needs reported energy, protein, fat, total carbohydrate and fibre from one source.",
  "checkMissing.proximate-sum": "Proximate sum needs water, protein, fat, total carbohydrate and ash.",
  "checkMissing.fibre-within-carbohydrate": "Needs dietary fibre and total carbohydrate.",
  "checkMissing.macronutrient-total": "Needs protein, fat and total carbohydrate.",
};

const ES = {
  "meta.title": "Explorador de la composición nutricional de cultivos andinos",
  "meta.description":
    "Composición proximal, energía, minerales seleccionados y vitaminas de cultivos andinos y de alimentos amazónicos consumidos en Bolivia, con el estado del alimento, la fuente y el nivel de verificación de cada valor.",
  "skip.results": "Ir a los resultados",
  "lang.label": "Idioma",
  "header.eyebrow": "Composición de alimentos · Datos abiertos",
  "header.title": "Explorador de la composición nutricional de cultivos andinos",
  "header.lede":
    "Composición proximal, energía, minerales seleccionados y vitaminas de cultivos andinos y de alimentos amazónicos consumidos en Bolivia. Cada valor indica el estado del alimento, su fuente y hasta qué punto se ha verificado.",
  "header.map": "Mapa: dónde se registran los cultivos en Bolivia (se abre en una pestaña nueva)",
  "map.metaTitle": "Dónde se registran los cultivos en Bolivia",
  "map.title": "Dónde se registran los cultivos en Bolivia",
  "map.description": "Mapa de los lugares de Bolivia donde las fuentes citadas registran los cultivos del explorador de cultivos andinos.",
  "map.lede": "{mapped} de los {total} cultivos tienen una ubicación en una fuente citada y otros {national} constan solo para Bolivia en su conjunto. Elija un cultivo o seleccione un lugar en el mapa.",
  "map.skip": "Ir a la lista de lugares",
  "map.back": "Explorador de la composición nutricional",
  "map.choose": "Cultivo",
  "map.label": "Mapa de Bolivia",
  "map.allCrops": "Todos los cultivos",
  "map.withLocation": "Con ubicación",
  "map.nationalOnly": "Registrado para Bolivia en su conjunto",
  "map.nationalHint": "La fuente registra este cultivo en Bolivia, pero no indica dónde, por lo que no se marca nada en el mapa.",
  "map.withoutLocation": "Sin ubicación registrada",
  "map.count": "{place}: {count} cultivos",
  "map.countOne": "{place}: 1 cultivo",
  "map.page": ", p. {page}",
  "map.none": "Ninguna fuente citada indica todavía una ubicación en Bolivia para este cultivo. Esto no significa que no se cultive allí.",
  "map.approximate": "(posición aproximada)",
  "map.showAll": "Mostrar todos los cultivos",
  "map.overview": "Todos los lugares",
  "map.overviewHint": "Número de cultivos registrados en cada lugar. Abra un lugar para ver sus cultivos.",
  "map.key.place": "Localidad o comunidad",
  "map.key.region": "Región (esquemática)",
  "map.key.department": "Departamento",
  "map.kind.place": "Localidad o comunidad",
  "map.kind.region": "Región, dibujada de forma esquemática",
  "map.kind.department": "Departamento: registros y estadísticas del departamento en su conjunto",
  "map.kind.country": "Registros del país en su conjunto; las fuentes no indican el departamento",
  "map.area": "{area} ha, {share} % de la superficie nacional, 2024-2025",
  "map.shareTitle": "Parte de la superficie nacional en cada departamento, 2024-2025:",
  "map.category": "Las estadísticas incluyen este cultivo en una categoría combinada: {category}.",
  "map.evidence.grown": "Cultivado o producido",
  "map.evidence.wild": "Silvestre o recolectado",
  "map.evidence.use": "Consumido o utilizado; no se indica dónde se cultiva",
  "map.readingHeading": "Cómo leer este mapa",
  "map.reading": "El mapa muestra dónde una fuente citada registra un cultivo. Cuando las estadísticas nacionales incluyen un cultivo, los departamentos se colorean según su parte de la superficie cultivada en 2024-2025 (cifras preliminares). Una zona vacía significa que no se introdujo ninguna evidencia, no que el cultivo esté ausente.",
  "map.precision": "Las regiones se dibujan como óvalos esquemáticos porque las fuentes las nombran sin límites. Los departamentos se colorean enteros, aunque un cultivo puede crecer solo en una parte.",
  "map.credit": "Contornos de los departamentos: Natural Earth (dominio público). Posición de las localidades: GeoNames (CC BY 4.0) cuando está disponible.",
  "summary.label": "Resumen del conjunto de datos",
  "summary.crops": "Cultivos",
  "summary.withData": "Con datos de composición",
  "summary.values": "Valores con fuente",
  "summary.references": "Referencias citadas",
  "controls.label": "Opciones de búsqueda, filtro y visualización",
  "controls.search": "Buscar",
  "controls.searchPlaceholder": "Nombre, especie, familia o compuesto",
  "controls.group": "Grupo de cultivo",
  "controls.region": "Región",
  "controls.origin": "Origen",
  "controls.sort": "Ordenar por",
  "controls.basis": "Expresar los valores",
  "controls.view": "Vista",
  "controls.sourcedOnly": "Solo cultivos cuyos valores tienen una fuente identificada",
  "controls.reset": "Restablecer",
  "status.loading": "Cargando el conjunto de datos…",
  "status.showing": "Se muestran {count} de {total} cultivos.",
  "status.showingOne": "Se muestra {count} de {total} cultivos.",
  "status.showingQuery": "Se muestran {count} de {total} cultivos que coinciden con «{query}».",
  "status.showingQueryOne": "Se muestra {count} de {total} cultivos, que coincide con «{query}».",
  "load.fileProtocol":
    "El conjunto de datos no se puede cargar desde una dirección file://. Sirva la carpeta por HTTP (por ejemplo, con «npm start») y abra la dirección local.",
  "load.failed": "No se pudo cargar el conjunto de datos: {message}",
  "results.label": "Fichas de cultivos",
  "methods.heading": "Métodos y calidad de los datos",
  "methods.levels": "Niveles de verificación",
  "sources.title": "Fuentes ({count})",
  "sources.methods": "Fuentes de los métodos ({count})",
  "credits.heading": "Créditos de las fotografías",
  "credits.intro":
    "Las fotografías proceden de Wikimedia Commons; se redimensionaron y se convirtieron a WebP. Cada una conserva su licencia y su autoría originales.",
  "credits.by": ", de {author}, ",
  "credits.via": ", vía Wikimedia Commons.",
  "ref.and": "y",
  "ref.availableAt": "Disponible en:",
  "ref.article": "artículo",
  "ref.noDate": "s. f.",
  "footer.version": "Versión del conjunto de datos",
  "footer.download": "Descargar:",
  "footer.csv": "CSV (formato largo)",
  "footer.code": "Código fuente",
  "footer.disclaimer":
    "Para investigación y docencia; no es consejo dietético ni médico. La composición varía según el genotipo, el entorno de cultivo, el procesamiento y el método analítico.",

  "basis.as-described": "Por 100 g tal como se describe",
  "basis.dry-matter": "Por 100 g de materia seca",
  "basis.per-100-kcal": "Por 100 kcal",
  "basisNote.mixed":
    "Estos alimentos están en estados distintos (por ejemplo, semillas secas, productos deshidratados, tubérculos frescos y frutas frescas), por lo que los valores por 100 g no son comparables entre sí. Compare en base de materia seca o por 100 kcal.",
  "basisNote.dryMatter":
    "Los valores en materia seca requieren el contenido de agua, que se informa para {withWater} de los {count} cultivos mostrados. Los demás valores se muestran como «–».",
  "basisNote.perEnergy":
    "Los valores por 100 kcal expresan densidad de nutrientes y no dependen del contenido de agua. La energía se muestra por 100 g tal como se describe.",
  "unit.dryMatter": "MS",

  "view.cards": "Fichas",
  "view.table": "Tabla",

  "group.all": "Todos los grupos",
  "group.pseudocereal": "Pseudocereal",
  "group.cereal": "Cereal",
  "group.grain_legume": "Leguminosa de grano",
  "group.oilseed": "Oleaginosa",
  "group.root_tuber": "Raíz o tubérculo",
  "group.fruit": "Fruta",
  "group.vegetable": "Hortaliza o condimento",
  "group.cyanobacterium": "Cianobacteria (de recolección silvestre)",
  "region.all": "Todas las regiones",
  "region.andes": "Andes",
  "region.amazonia": "Amazonía",
  "origin.all": "Todos los orígenes",
  "origin.native": "Nativo",
  "origin.introduced": "Introducido",
  "origin.unresolved": "Sin resolver",

  "condition.dry": "Seco",
  "condition.dried": "Deshidratado",
  "condition.fresh": "Fresco",
  "condition.cooked": "Cocido",

  "sort.name": "Nombre (A–Z)",
  "sort.protein-desc": "Proteína (de mayor a menor)",
  "sort.fibre-desc": "Fibra dietética (de mayor a menor)",
  "sort.fat-desc": "Grasa (de mayor a menor)",
  "sort.iron-desc": "Hierro (de mayor a menor)",
  "sort.calcium-desc": "Calcio (de mayor a menor)",
  "sort.zinc-desc": "Zinc (de mayor a menor)",
  "sort.vitamin-c-desc": "Vitamina C (de mayor a menor)",
  "sort.energy-asc": "Energía (de menor a mayor)",

  "table.label": "Tabla de composición",
  "table.caption": "Composición de {count} cultivos, {basis}.",
  "table.captionOne": "Composición de {count} cultivo, {basis}.",
  "table.crop": "Cultivo",
  "table.state": "Estado del alimento",
  "table.status": "Estado de la fuente",
  "table.fat": "Grasa",
  "table.carbohydrate_total": "Carbohidratos totales",
  "table.fibre": "Fibra",
  "table.vitamin_a_re": "Vit. A (ER)",
  "table.vitamin_a_rae": "Vit. A (EAR)",
  "table.thiamine": "Vit. B1",
  "table.riboflavin": "Vit. B2",
  "table.niacin": "Niacina",
  "table.vitamin_c": "Vit. C",

  "noteKind.bioactive": "Compuestos bioactivos",
  "noteKind.antinutrient": "Antinutrientes y tóxicos",
  "noteKind.processing": "Procesamiento",
  "noteKind.context": "Contexto",
  "card.otherNames": "Otros nombres:",
  "notes.label": "Notas sobre {name}",
  "note.unchecked": "aún no comprobado",
  "note.uncheckedTitle": "Esta afirmación aún no se ha comprobado con la fuente citada.",
  "citation.needed": "[cita requerida]",

  "badge.verified": "Verificado",
  "badge.corroborated": "Fuente identificada",
  "badge.partial": "Fuente parcial",
  "badge.unverified": "Fuente no documentada",
  "badge.pending": "Composición pendiente",

  "level.verified": "Verificado",
  "level.corroborated": "Corroborado",
  "level.unverified": "No verificado",

  "match.direct": "Directa: la fuente describe este cultivo",
  "match.proxy": "Sustituto: la fuente describe un alimento afín",
  "match.unknown": "Desconocida",

  "missing.pending": "Composición pendiente",
  "missing.notReported": "No informado",
  "missing.waterDryMatter": "No aplicable en base de materia seca",
  "missing.noWater": "No se informa el contenido de agua, por lo que no hay valor en materia seca",
  "missing.notAvailable": "No disponible",
  "missing.otherSource": "Medido en otra muestra; solo se muestra por 100 g de alimento",
  "value.unverified": "Valor no verificado",
  "value.otherSource": "de otra fuente",
  "metric.per100g": "{label} (por 100 g)",
  "pending.title": "Datos de composición pendientes",
  "photo.caption": "Foto: {author} · ",

  "empty.title": "Ningún cultivo coincide con estos filtros",
  "empty.body": "Cambie el texto de búsqueda o el grupo de cultivo, o borre todos los filtros.",
  "empty.clear": "Borrar filtros",

  "provenance.title": "Procedencia",
  "provenance.titleWithChecks": "Procedencia y controles de calidad",
  "provenance.composition": "Composición",
  "provenance.pending": "Pendiente.",
  "provenance.taxonomy": "Taxonomía",
  "provenance.source": "Fuente",
  "provenance.otherSource": "† {component}, de otra fuente",
  "provenance.notDocumented": "No documentada (valores heredados de la versión 0.1)",
  "provenance.match": "Correspondencia del alimento",
  "provenance.verification": "Verificación",
  "provenance.verificationText":
    "{identified} de {total} valores con fuente identificada; {verified} comprobados con el registro primario.",
  "provenance.foodNote": "Nota sobre el alimento",

  "checks.heading": "Controles de calidad",
  "check.energy": "Recálculo de la energía",
  "check.proximate-sum": "Suma de componentes proximales",
  "check.fibre-within-carbohydrate": "Fibra dentro de los carbohidratos totales",
  "check.macronutrient-total": "Total de macronutrientes",
  "checkStatus.pass": "Correcto",
  "checkStatus.warn": "Revisar",
  "checkStatus.fail": "Error",
  "checkStatus.not-applicable": "n/a",
  "checkDetail.energy":
    "Declarada {reported} kcal; recalculada {calculated} kcal ({difference}; tolerancia ±{tolerance} %).",
  "checkDetail.proximate-sum": "Suma {sum} g/100 g (esperado {min}–{max} g).",
  "checkDetail.fibre-within-carbohydrate": "{fibre} g de fibra; {carbohydrate} g de carbohidratos totales.",
  "checkDetail.macronutrient-total": "{total} g/100 g.",
  "checkMissing.energy":
    "El control de energía requiere la energía declarada, proteína, grasa, carbohidratos totales y fibra de una misma fuente.",
  "checkMissing.proximate-sum": "La suma de proximales requiere agua, proteína, grasa, carbohidratos totales y ceniza.",
  "checkMissing.fibre-within-carbohydrate": "Requiere fibra dietética y carbohidratos totales.",
  "checkMissing.macronutrient-total": "Requiere proteína, grasa y carbohidratos totales.",

  "component.energy": "Energía",
  "component.water": "Agua",
  "component.protein": "Proteína",
  "component.fat": "Grasa total",
  "component.carbohydrate_total": "Carbohidratos totales (por diferencia)",
  "component.fibre": "Fibra dietética",
  "component.ash": "Ceniza",
  "component.calcium": "Calcio",
  "component.iron": "Hierro",
  "component.zinc": "Zinc",
  "component.vitamin_a_re": "Vitamina A (equivalentes de retinol)",
  "component.vitamin_a_rae": "Vitamina A (equivalentes de actividad de retinol)",
  "component.thiamine": "Tiamina",
  "component.riboflavin": "Riboflavina",
  "component.niacin": "Niacina",
  "component.vitamin_c": "Vitamina C",
};

/** Message catalogue by language. Component labels in English come from the dataset. */
export const MESSAGES = Object.freeze({ en: Object.freeze(EN), es: Object.freeze(ES) });

/**
 * Whether a value is a supported language code.
 *
 * @param {unknown} value Candidate code.
 * @returns {boolean}
 */
export function isLanguage(value) {
  return typeof value === "string" && LANGUAGES.includes(value);
}

/**
 * Primary language subtag of a BCP 47 tag, lower-cased ("es-PE" → "es").
 *
 * @param {unknown} tag Language tag.
 * @returns {string}
 */
function primarySubtag(tag) {
  return String(tag ?? "").split("-")[0].toLowerCase();
}

/**
 * Choose the interface language: an explicit request (the "lang" URL
 * parameter) wins, then a stored choice, then the browser's preferences.
 *
 * @param {{requested?: string|null, stored?: string|null, preferred?: readonly string[]}} [options]
 * @returns {string} A code from {@link LANGUAGES}.
 */
export function resolveLanguage({ requested = null, stored = null, preferred = [] } = {}) {
  if (isLanguage(requested)) return requested;
  if (isLanguage(stored)) return stored;
  const match = preferred.map(primarySubtag).find(isLanguage);
  return match ?? DEFAULT_LANGUAGE;
}

/**
 * BCP 47 locale for a language code, used for lang attributes and Intl.
 *
 * @param {string} language Code from {@link LANGUAGES}.
 * @returns {string}
 */
export function localeFor(language) {
  return LOCALES[language] ?? LOCALES[DEFAULT_LANGUAGE];
}

/**
 * Replace {name} placeholders with values. Unknown placeholders become "".
 *
 * @param {string} template Message template.
 * @param {Record<string, unknown>} vars Placeholder values.
 * @returns {string}
 */
export function interpolate(template, vars = {}) {
  return template.replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? ""));
}

/**
 * Whether a message exists for a language (without falling back).
 *
 * @param {string} language Language code.
 * @param {string} key Message key.
 * @returns {boolean}
 */
export function hasMessage(language, key) {
  return Object.hasOwn(MESSAGES[language] ?? {}, key);
}

/**
 * Create a translation function for a language. Missing keys fall back to
 * English, then to the key itself, so a gap never breaks rendering.
 *
 * @param {string} language Code from {@link LANGUAGES}.
 * @returns {(key: string, vars?: Record<string, unknown>) => string}
 */
export function createTranslator(language) {
  const messages = MESSAGES[isLanguage(language) ? language : DEFAULT_LANGUAGE];
  return (key, vars) => interpolate(messages[key] ?? MESSAGES.en[key] ?? key, vars);
}
