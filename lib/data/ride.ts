import { memberdevSites, roles } from "@/lib/data/experience";
import type { Text } from "@/lib/i18n";

/** One stop on Home's ride. The sign beside the road shows `name` and `year`. */
export type RideStop<S = string> = {
  id: string;
  /** names on the sign; one name with a year, or the list of places ahead */
  sign?: { kind: "stop"; name: string; year: string } | { kind: "places"; names: string[] } | { kind: "town"; name: string };
  title: S;
  /** the dates of a job */
  period?: S;
  body: S;
  link?: { href: string; label: S; primary?: boolean };
};

/** Company and dates come from the experience page, so the two never disagree. */
function job(slug: string, body: Text, link?: RideStop<Text>["link"]): RideStop<Text> {
  const role = roles.find((r) => r.slug === slug)!;
  return {
    id: slug,
    sign: { kind: "stop", name: role.company, year: role.period.en.match(/\d{4}/)![0] },
    title: { en: role.company, es: role.company },
    period: role.period,
    body,
    link,
  };
}

const sites = memberdevSites.length;

export const rideStops: RideStop<Text>[] = [
  {
    id: "start",
    title: { en: "The road here", es: "El camino hasta aquí" },
    body: {
      en: "I've worked remotely since August 2020. I started out answering support chats, and now I build AI tools. Keep scrolling to ride past each stop.",
      es: "Trabajo de forma remota desde agosto de 2020. Empecé respondiendo chats de soporte y ahora desarrollo herramientas de IA. Sigue bajando para pasar por cada parada.",
    },
  },
  job("hostinger", {
    en: "I helped more than 4,800 customers over chat and email with their hosting, domains, DNS and WordPress sites.",
    es: "Ayudé a más de 4800 clientes por chat y correo con su hosting, sus dominios, su DNS y sus sitios en WordPress.",
  }),
  job("digitalocean", {
    en: "I looked after more than 450 hosting accounts at Cloudways, which DigitalOcean bought in 2022. Together they paid about $160K a month.",
    es: "Me encargué de más de 450 cuentas de hosting en Cloudways, que DigitalOcean compró en 2022. Juntas pagaban unos 160 000 USD al mes.",
  }),
  job(
    "memberdev",
    {
      en: `I look after ${sites} WordPress membership sites and build the AI chat that answers their members' questions.`,
      es: `Me encargo de ${sites} sitios de membresía en WordPress y desarrollo el chat de IA que responde las preguntas de sus miembros.`,
    },
    { href: "/experience", label: { en: "Full experience", es: "Experiencia completa" } },
  ),
  {
    id: "projects",
    sign: { kind: "places", names: ["QBank", "ABS Assistant", "Efe1:6"] },
    title: { en: "What I'm building", es: "Lo que construyo" },
    body: {
      en: "Doctors study for their board exam with QBank. ABS Assistant is in private beta, and Efe1:6 is still in development.",
      es: "Los médicos preparan su examen de certificación con QBank. ABS Assistant está en beta privada y Efe1:6 sigue en desarrollo.",
    },
    link: { href: "/projects", label: { en: "See my projects", es: "Ver mis proyectos" }, primary: true },
  },
  {
    id: "malaga",
    sign: { kind: "town", name: "Málaga" },
    title: { en: "Málaga, Spain", es: "Málaga, España" },
    body: {
      en: "This is where I live. I work remotely, in hours that overlap with Europe and the Americas.",
      es: "Aquí vivo. Trabajo de forma remota, en un horario que coincide con Europa y América.",
    },
    link: { href: "/about", label: { en: "About me", es: "Sobre mí" } },
  },
];

/** Metres along the road where the first sign stands, and the distance between signs. */
const FIRST_SIGN = 347;
const SIGN_EVERY = 292;

/** The signs to build, in order: one for every stop after the start. */
export const rideSigns = rideStops
  .flatMap((stop) => stop.sign ?? [])
  .map((sign, i) => ({ ...sign, at: FIRST_SIGN + i * SIGN_EVERY }));
