/**
 * Four of Efe1:6's own covers, captured from the app with the name left off,
 * and where the name goes on each. Sizes and positions are the ones in the
 * app's templates: `x`, `width` and `size` are shares of the cover's width,
 * `y` is a share of its height.
 */
export type PlannerCover = {
  id: "horizonte" | "cumbre" | "olivo" | "roseton";
  /** the cover's name in the app */
  name: string;
  src: string;
  /** cover colour, for the spine, the back and the swatch */
  color: string;
  text: {
    font: "kalnia" | "fraunces" | "ibarra";
    weight: number;
    y: number;
    width: number;
    size: number;
    spacing: number;
    uppercase?: boolean;
  };
};

export const coverSize = { width: 900, height: 1279 };

export const plannerCovers: PlannerCover[] = [
  {
    id: "horizonte",
    name: "Horizonte",
    src: "/images/projects/efe16-covers/horizonte.webp",
    color: "#1a1816",
    text: { font: "kalnia", weight: 300, y: 0.795, width: 0.66, size: 0.098, spacing: 0.12, uppercase: true },
  },
  {
    id: "cumbre",
    name: "Cumbre",
    src: "/images/projects/efe16-covers/cumbre.webp",
    color: "#111936",
    text: { font: "fraunces", weight: 350, y: 0.815, width: 0.74, size: 0.125, spacing: 0 },
  },
  {
    id: "olivo",
    name: "Olivo",
    src: "/images/projects/efe16-covers/olivo.webp",
    color: "#1e2c20",
    text: { font: "ibarra", weight: 500, y: 0.42, width: 0.44, size: 0.15, spacing: 0 },
  },
  {
    id: "roseton",
    name: "Rosetón",
    src: "/images/projects/efe16-covers/roseton.webp",
    color: "#2f0e19",
    text: { font: "ibarra", weight: 500, y: 0.782, width: 0.76, size: 0.115, spacing: 0.1, uppercase: true },
  },
];

export const plannerPages = {
  left: "/images/projects/efe16-covers/page-left.webp",
  right: "/images/projects/efe16-covers/page-right.webp",
};

/** what the cover says until someone types a name */
export const sampleName = "Juan Pablo";

/** printed on every week, in Spanish like the planner itself */
export const plannerPageHeader = "Agenda de";
