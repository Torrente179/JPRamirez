import type { Text } from "@/lib/i18n";
import { qbankShots } from "@/lib/data/qbank-shots";

export type ProjectStatus = "Production" | "In development" | "Private beta";

export const statusLabels: Record<ProjectStatus, Text> = {
  Production: { en: "Production", es: "En producción" },
  "In development": { en: "In development", es: "En desarrollo" },
  "Private beta": { en: "Private beta", es: "Beta privada" },
};

// `S` is Text in the data below and a string once localized.

/** A box on a screenshot, in percent of its width and height, and the note that explains it. */
export type ShotNote<S = string> = {
  x: number;
  y: number;
  w: number;
  h: number;
  text: S;
};

export type ProjectMedia<S = string> = {
  src: string;
  alt: S;
  width: number;
  height: number;
  /** title in the screenshot viewer, when the image isn't also in the gallery */
  caption?: S;
};

export type GalleryShot<S = string> = {
  src: string;
  alt: S;
  caption: S;
  width: number;
  height: number;
  /** heading the shot is listed under, e.g. "Admin" */
  group?: S;
  /** walkthrough notes shown in the viewer */
  notes?: ShotNote<S>[];
};

export type Project<S = string> = {
  slug: string;
  name: string;
  tagline: S;
  summary: S;
  stack: string[];
  status: ProjectStatus;
  link?: string;
  /** button text for the live link; defaults to the host */
  linkLabel?: S;
  /** featured projects get a scene of their own on the Projects page; the rest share a grid */
  featured: boolean;
  /** something to try on the Projects page, linked from the case study */
  demo?: { id: "try-assistant" | "try-planner"; label: S };
  media: ProjectMedia<S>;
  gallery?: GalleryShot<S>[];
  /** tiny pre-blurred image used as the page's light */
  ambient: string;
  glance: { label: S; value: S }[];
};

export const projects: Project<Text>[] = [
  {
    slug: "qbank",
    name: "QBank",
    tagline: {
      en: "The question bank I built for Obesity Medicine Review",
      es: "El banco de preguntas que desarrollé para Obesity Medicine Review",
    },
    summary: {
      en: "Doctors use it to study for the obesity medicine board exam. It replaced SpeedExam on 1 October 2026, and in the first two weeks members answered 163,000 questions over more than 6,000 hours of tests.",
      es: "Los médicos lo usan para preparar el examen de certificación en medicina de la obesidad. Reemplazó a SpeedExam el 1 de octubre de 2026, y en las dos primeras semanas los miembros respondieron 163 000 preguntas en más de 6000 horas de exámenes.",
    },
    stack: ["WordPress", "PHP", "MySQL", "JavaScript", "esbuild", "Playwright", "axe-core"],
    status: "Production",
    link: "https://obesitymedicinereview.com/online-qbank/",
    linkLabel: { en: "OMR's QBank page", es: "QBank en el sitio de OMR" },
    featured: true,
    media: {
      src: "/images/projects/qbank-create.jpg",
      alt: {
        en: "QBank Create test screen with ready-made sets, a question count, your own mix by topic, and a summary of the test",
        es: "Pantalla para crear un examen en QBank, con sets listos, el número de preguntas, una mezcla propia por tema y un resumen del examen",
      },
      width: 1800,
      height: 1125,
    },
    gallery: qbankShots,
    ambient: "/images/ambient/qbank.webp",
    glance: [
      {
        label: { en: "Status", es: "Estado" },
        value: { en: "Live since 1 October 2026", es: "En producción desde el 1 de octubre de 2026" },
      },
      {
        label: { en: "First two weeks", es: "Primeras dos semanas" },
        value: { en: "163,000 questions answered", es: "163 000 preguntas respondidas" },
      },
      {
        label: { en: "Time in tests", es: "Tiempo en exámenes" },
        value: { en: "6,000+ hours", es: "Más de 6000 horas" },
      },
      {
        label: { en: "Migrated", es: "Migradas" },
        value: { en: "2,713 questions from SpeedExam", es: "2713 preguntas desde SpeedExam" },
      },
      {
        label: { en: "Built for", es: "Hecho para" },
        value: {
          en: "Obesity Medicine Review, at MemberDev",
          es: "Obesity Medicine Review, en MemberDev",
        },
      },
    ],
  },
  {
    slug: "abs-assistant",
    name: "ABS Assistant",
    tagline: {
      en: "The AI chat I'm building for Adam Block Studios",
      es: "El chat de IA que estoy desarrollando para Adam Block Studios",
    },
    summary: {
      en: "Adam Block Studios teaches people to process photos of the night sky. Members ask the assistant a question and it answers from the lessons, with a link to the moment in the video where the answer comes from.",
      es: "Adam Block Studios enseña a procesar fotos del cielo nocturno. Los miembros le hacen una pregunta al asistente y este responde con lo que dicen las lecciones, con un enlace al momento del video de donde sale la respuesta.",
    },
    stack: ["WordPress", "PHP", "JavaScript", "Python", "Postgres"],
    status: "Private beta",
    featured: true,
    demo: { id: "try-assistant", label: { en: "Try a sample chat", es: "Prueba un chat de ejemplo" } },
    media: {
      src: "/images/projects/abs-home.jpg",
      alt: {
        en: "The assistant's opening screen: a spiral galaxy, the greeting Clear skies, a question box and three suggested questions",
        es: "Pantalla inicial del asistente: una galaxia espiral, el saludo Clear skies, un cuadro para preguntar y tres preguntas sugeridas",
      },
      caption: { en: "Opening screen", es: "Pantalla inicial" },
      width: 1800,
      height: 1125,
    },
    gallery: [
      {
        src: "/images/projects/abs-chat.jpg",
        alt: {
          en: "An answer with numbered sources and two lesson cards under it, using a sample question and sample lessons",
          es: "Una respuesta con fuentes numeradas y dos tarjetas de lecciones debajo, con una pregunta y lecciones de ejemplo",
        },
        caption: { en: "An answer and its sources", es: "Una respuesta y sus fuentes" },
        width: 1800,
        height: 1125,
      },
      {
        src: "/images/projects/abs-phone.jpg",
        alt: {
          en: "The assistant on a phone: the opening screen and an answer with sample lessons",
          es: "El asistente en un celular: la pantalla inicial y una respuesta con lecciones de ejemplo",
        },
        caption: { en: "On a phone", es: "En el celular" },
        width: 1800,
        height: 1125,
      },
    ],
    ambient: "/images/ambient/abs.webp",
    glance: [
      {
        label: { en: "Status", es: "Estado" },
        value: { en: "Private beta, not public yet", es: "Beta privada, aún no es público" },
      },
      {
        label: { en: "Library", es: "Biblioteca" },
        value: {
          en: "1,000+ lesson videos, 300+ hours",
          es: "Más de 1000 videos, más de 300 horas",
        },
      },
      {
        label: { en: "Answers", es: "Respuestas" },
        value: { en: "Only from the lessons, with sources", es: "Solo de las lecciones, con fuentes" },
      },
      {
        label: { en: "Access", es: "Acceso" },
        value: { en: "Checked for each member", es: "Se revisa para cada miembro" },
      },
      {
        label: { en: "Built for", es: "Hecho para" },
        value: { en: "Adam Block Studios, at MemberDev", es: "Adam Block Studios, en MemberDev" },
      },
    ],
  },
  {
    slug: "efe16",
    name: "Efe1:6",
    tagline: {
      en: "A site for designing your own Christian planner for 2027",
      es: "Un sitio para diseñar tu propia agenda cristiana 2027",
    },
    summary: {
      en: "You type your name and it's already on the cover. From there you pick a finished planner or start your own, change anything on it, and turn it around in 3D. The site then lays out every page for the printer.",
      es: "Escribes tu nombre y ya aparece en la tapa. De ahí eliges una agenda terminada o empiezas la tuya, le cambias lo que quieras y la giras en 3D. Después el sitio arma todas las páginas para la imprenta.",
    },
    stack: ["Astro", "JavaScript", "three.js", "WebAssembly", "Cloudflare R2", "Vercel"],
    status: "In development",
    featured: true,
    demo: { id: "try-planner", label: { en: "Make a cover", es: "Haz una tapa" } },
    media: {
      src: "/images/projects/efe16-finished.jpg",
      alt: {
        en: "Efe1:6's finished planners: a list of ten styles beside a black planner with a gold sunrise and the name Juan Pablo on the cover",
        es: "Las agendas terminadas de Efe1:6: una lista de diez estilos junto a una agenda negra con un amanecer dorado y el nombre Juan Pablo en la tapa",
      },
      caption: { en: "Finished planners", es: "Agendas terminadas" },
      width: 1800,
      height: 1125,
    },
    gallery: [
      {
        src: "/images/projects/efe16-workbench.jpg",
        alt: {
          en: "The workbench: cover templates on the left, the planner in the middle, and binding, finish and paper on the right",
          es: "La mesa de trabajo: plantillas de tapa a la izquierda, la agenda en el centro, y la encuadernación, el acabado y el papel a la derecha",
        },
        caption: { en: "Workbench · the cover", es: "Mesa de trabajo · la tapa" },
        width: 1800,
        height: 1125,
      },
      {
        src: "/images/projects/efe16-pages.jpg",
        alt: {
          en: "The workbench on the inside pages: a week across two pages, with modules to drag in",
          es: "La mesa de trabajo en las páginas interiores: una semana a doble página, con módulos para arrastrar",
        },
        caption: { en: "Workbench · the week", es: "Mesa de trabajo · la semana" },
        width: 1800,
        height: 1125,
      },
      {
        src: "/images/projects/efe16-3d.jpg",
        alt: {
          en: "The planner in 3D: navy cloth cover with the name Sara in gold and a ribbon, with controls for cover, stamping, paper and ribbon",
          es: "La agenda en 3D: tapa de tela azul con el nombre Sara en dorado y una cinta, con controles de tapa, estampado, papel y cinta",
        },
        caption: { en: "The planner in 3D", es: "La agenda en 3D" },
        width: 1800,
        height: 1125,
      },
    ],
    ambient: "/images/ambient/efe16.webp",
    glance: [
      {
        label: { en: "Status", es: "Estado" },
        value: { en: "In development", es: "En desarrollo" },
      },
      {
        label: { en: "Language", es: "Idioma" },
        value: { en: "Spanish, for Colombia", es: "Español, para Colombia" },
      },
      {
        label: { en: "Finished planners", es: "Agendas terminadas" },
        value: { en: "10, all editable", es: "10, todas editables" },
      },
      {
        label: { en: "Bindings", es: "Encuadernación" },
        value: { en: "Sewn, ring or soft cover", es: "Cosida, con argolla o flexible" },
      },
      {
        label: { en: "Printing", es: "Impresión" },
        value: { en: "Laid out page by page as a PDF", es: "Se arma página por página en PDF" },
      },
    ],
  },
  {
    slug: "giseugc",
    name: "GiseUGC",
    tagline: {
      en: "A video-first website for a UGC creator",
      es: "Un sitio web centrado en el video para una creadora de UGC",
    },
    summary: {
      en: "Gisela Saldarriaga's website. Her videos stream from Cloudflare R2, and the site is in Spanish with an English version at /en/.",
      es: "El sitio web de Gisela Saldarriaga. Sus videos se transmiten desde Cloudflare R2, y el sitio está en español, con una versión en inglés en /en/.",
    },
    stack: ["React", "TypeScript", "Vite", "GSAP", "Lenis", "three.js", "HLS", "Cloudflare R2"],
    status: "Production",
    link: "https://giselasaldarriaga.com",
    featured: false,
    media: {
      src: "/images/projects/giseugc-home.jpg",
      alt: {
        en: "GiseUGC home page in Spanish: Gisela's portrait, her name, and a vertical video reel",
        es: "Página de inicio de GiseUGC en español: el retrato de Gisela, su nombre y un reel de video vertical",
      },
      width: 1280,
      height: 720,
    },
    ambient: "/images/ambient/giseugc.webp",
    glance: [
      {
        label: { en: "Status", es: "Estado" },
        value: { en: "Live, still maintained", es: "En producción, con mantenimiento" },
      },
      {
        label: { en: "Languages", es: "Idiomas" },
        value: { en: "Spanish at /, English at /en/", es: "Español en /, inglés en /en/" },
      },
      {
        label: { en: "Video", es: "Video" },
        value: { en: "HLS, MP4 fallback", es: "HLS, con MP4 de respaldo" },
      },
      {
        label: { en: "Files", es: "Archivos" },
        value: { en: "Cloudflare R2", es: "Cloudflare R2" },
      },
      {
        label: { en: "Server", es: "Servidor" },
        value: { en: "None, static build", es: "Ninguno, sitio estático" },
      },
    ],
  },
  {
    slug: "budget-expense",
    name: "Budget & Expense",
    tagline: {
      en: "My personal finance app, in English and Spanish",
      es: "Mi app de finanzas personales, en inglés y en español",
    },
    summary: {
      en: "Envelope budgets, investments, net worth and several currencies in one place, with CSV and bank statement imports.",
      es: "Presupuestos por sobres, inversiones, patrimonio neto y varias monedas en un solo lugar, con importación de CSV y de estados de cuenta bancarios.",
    },
    stack: ["Next.js 16", "React 19", "Tailwind v4", "Base UI", "Supabase", "Recharts", "Zod"],
    status: "Production",
    link: "https://budget-expense-seven.vercel.app",
    linkLabel: { en: "Open the app", es: "Abrir la app" },
    featured: false,
    media: {
      src: "/images/projects/budget-home.jpg",
      alt: {
        en: "Budget & Expense home with sample data: the money available, this month's plan, upcoming payments and trackers",
        es: "Inicio de Budget & Expense con datos de ejemplo: el dinero disponible, el plan del mes, los próximos pagos y los presupuestos",
      },
      caption: { en: "Home", es: "Inicio" },
      width: 1800,
      height: 1125,
    },
    gallery: [
      {
        src: "/images/projects/budget-envelopes.jpg",
        alt: {
          en: "Budget page with one coloured envelope per category and the plan for the month, with sample data",
          es: "Página de presupuesto con un sobre de color por categoría y el plan del mes, con datos de ejemplo",
        },
        caption: { en: "Envelopes", es: "Sobres" },
        width: 1800,
        height: 1125,
      },
      {
        src: "/images/projects/budget-insights.jpg",
        alt: {
          en: "Insights page with spending day by day and by category, with sample data",
          es: "Página de análisis con el gasto por día y por categoría, con datos de ejemplo",
        },
        caption: { en: "Insights", es: "Análisis" },
        width: 1800,
        height: 1125,
      },
      {
        src: "/images/projects/budget-wealth.jpg",
        alt: {
          en: "Net worth page with accounts, savings, investments and debts, with sample data",
          es: "Página de patrimonio neto con cuentas, ahorros, inversiones y deudas, con datos de ejemplo",
        },
        caption: { en: "Net worth", es: "Patrimonio neto" },
        width: 1800,
        height: 1125,
      },
      {
        src: "/images/projects/budget-phone.jpg",
        alt: {
          en: "Home, budget and insights on a phone, with sample data",
          es: "Inicio, presupuesto y análisis en un celular, con datos de ejemplo",
        },
        caption: { en: "On a phone", es: "En el celular" },
        width: 1800,
        height: 1125,
      },
    ],
    ambient: "/images/ambient/budget.webp",
    glance: [
      {
        label: { en: "Status", es: "Estado" },
        value: { en: "Live, still adding to it", es: "En producción, le sigo agregando cosas" },
      },
      {
        label: { en: "Languages", es: "Idiomas" },
        value: { en: "English and Spanish", es: "Inglés y español" },
      },
      {
        label: { en: "Currencies", es: "Monedas" },
        value: { en: "20, EUR as the base", es: "20, con el EUR como base" },
      },
      {
        label: { en: "Imports", es: "Importación" },
        value: { en: "CSV, Santander statements", es: "CSV, estados de cuenta de Santander" },
      },
      {
        label: { en: "Layout", es: "Diseño" },
        value: {
          en: "Bottom nav on phone, sidebar on desktop",
          es: "Barra inferior en el celular, barra lateral en escritorio",
        },
      },
    ],
  },
  {
    slug: "jptracker",
    name: "JPTracker",
    tagline: {
      en: "Time tracking and invoicing for my freelance work",
      es: "Registro de horas y facturación para mi trabajo freelance",
    },
    summary: {
      en: "A weekly calendar for logging hours, invoices that go from draft to final, and exports to PDF, CSV and PNG. Sign-in supports Google, Apple and passkeys, and the data sits behind Supabase row-level security.",
      es: "Un calendario semanal para registrar horas, facturas que pasan de borrador a definitivas y exportaciones a PDF, CSV y PNG. Se puede iniciar sesión con Google, Apple o llaves de acceso, y los datos están protegidos con la seguridad a nivel de fila de Supabase.",
    },
    stack: ["React 19", "TypeScript", "Vite", "Supabase", "jsPDF", "Recharts"],
    status: "Production",
    link: "https://jptimetracker.vercel.app",
    featured: false,
    media: {
      src: "/images/projects/jptracker-screen-time-dark.jpg",
      alt: {
        en: "JPTracker week view: a calendar of client tasks, a running timer, and weekly totals",
        es: "Vista semanal de JPTracker: un calendario de tareas por cliente, un temporizador en marcha y los totales de la semana",
      },
      caption: {
        en: "Week view · tasks and timers",
        es: "Vista semanal · tareas y temporizadores",
      },
      width: 1800,
      height: 1315,
    },
    gallery: [
      {
        src: "/images/projects/jptracker-screen-invoices.jpg",
        alt: { en: "JPTracker invoices screen", es: "Pantalla de facturas de JPTracker" },
        caption: { en: "Invoices · draft to final", es: "Facturas · de borrador a definitiva" },
        width: 1800,
        height: 1200,
      },
      {
        src: "/images/projects/jptracker-screen-reports.jpg",
        alt: {
          en: "JPTracker monthly reports screen",
          es: "Pantalla de reportes mensuales de JPTracker",
        },
        caption: { en: "Reports · client hours", es: "Reportes · horas por cliente" },
        width: 1800,
        height: 1200,
      },
    ],
    ambient: "/images/ambient/jptracker.webp",
    glance: [
      {
        label: { en: "Status", es: "Estado" },
        value: { en: "Deployed, in use", es: "Publicado y en uso" },
      },
      {
        label: { en: "Auth", es: "Acceso" },
        value: { en: "Email, Google, Apple, WebAuthn", es: "Correo, Google, Apple, WebAuthn" },
      },
      {
        label: { en: "Exports", es: "Exportación" },
        value: { en: "PDF, CSV, PNG", es: "PDF, CSV, PNG" },
      },
      {
        label: { en: "Time", es: "Horas" },
        value: { en: "Stored in UTC", es: "Guardadas en UTC" },
      },
      {
        label: { en: "Server", es: "Servidor" },
        value: { en: "None needed to invoice", es: "No hace falta para facturar" },
      },
    ],
  },
];

export type ClientWork<S = string> = {
  name: S;
  description: S;
  /** the case study, when there is one */
  slug?: string;
};

export const clientWork: ClientWork<Text>[] = [
  {
    name: { en: "AI chat on membership sites", es: "Chat de IA en sitios de membresía" },
    description: {
      en: "Chat assistants built into WordPress membership sites that answer from the site's own content.",
      es: "Asistentes de chat integrados en sitios de membresía en WordPress, que responden con el contenido del propio sitio.",
    },
    slug: "abs-assistant",
  },
  {
    name: { en: "Media offload", es: "Medios fuera del servidor" },
    description: {
      en: "Moving heavy media off WordPress servers and onto S3 or Cloudflare R2.",
      es: "Sacar los archivos multimedia pesados de los servidores de WordPress y pasarlos a S3 o Cloudflare R2.",
    },
  },
  {
    name: { en: "Migrations", es: "Migraciones" },
    description: {
      en: "Moving sites, DNS and databases to new hosts without taking them offline.",
      es: "Mover sitios, DNS y bases de datos a otros servidores sin dejarlos fuera de línea.",
    },
  },
];

export function projectHost(url: string) {
  return new URL(url).host.replace(/^www\./, "");
}
