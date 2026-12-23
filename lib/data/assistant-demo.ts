import type { Text } from "@/lib/i18n";

/**
 * The sample chat on Home and on the assistant's case study. Everything here
 * is written for this site: no real member questions, answers, lesson names or
 * times. Nothing is sent anywhere when someone picks a question.
 */
export type DemoSource<S = string> = {
  title: S;
  /** where in the video the answer comes from */
  at: string;
  /** the same moment as a share of the video's length, for the little timeline */
  progress: number;
  /** lessons outside the member's courses are shown but don't open */
  locked?: boolean;
};

export type DemoChat<S = string> = {
  id: string;
  question: S;
  /** sentences, each with the source it comes from (counted from 1) */
  answer: { text: S; source?: number }[];
  sources: DemoSource<S>[];
};

export const demoChats: DemoChat<Text>[] = [
  {
    id: "autostretch",
    question: {
      en: "Does an autostretch change my data?",
      es: "¿Un autostretch cambia mis datos?",
    },
    answer: [
      {
        text: {
          en: "No. An autostretch only changes how the image looks on your screen. The pixel values underneath stay the same, so the picture goes dark again when you turn it off.",
          es: "No. Un autostretch solo cambia cómo se ve la imagen en tu pantalla. Los valores de los píxeles siguen iguales, por eso la foto vuelve a verse oscura cuando lo apagas.",
        },
        source: 1,
      },
      {
        text: {
          en: "Do the steps that need linear data first, like removing gradients and calibrating color, and then stretch a copy for good.",
          es: "Haz primero los pasos que necesitan datos lineales, como quitar gradientes y calibrar el color, y después aplica un estirado permanente a una copia.",
        },
        source: 2,
      },
    ],
    sources: [
      {
        title: { en: "Sample lesson: Looking at linear data", es: "Lección de ejemplo: Ver datos lineales" },
        at: "4:10",
        progress: 0.24,
      },
      {
        title: { en: "Sample lesson: Your first stretch", es: "Lección de ejemplo: Tu primer estirado" },
        at: "12:35",
        progress: 0.62,
      },
    ],
  },
  {
    id: "flats",
    question: { en: "Why do I need flat frames?", es: "¿Para qué necesito los flats?" },
    answer: [
      {
        text: {
          en: "A flat is a photo of an evenly lit surface, so it records the shadows your own equipment adds, like dark corners and rings from dust.",
          es: "Un flat es una foto de una superficie iluminada de forma pareja, así que registra las sombras que agrega tu propio equipo, como esquinas oscuras y anillos de polvo.",
        },
        source: 1,
      },
      {
        text: {
          en: "Your software divides your images by it and those shadows go away. Take your flats with the same focus and camera angle you used that night.",
          es: "El programa divide tus imágenes entre el flat y esas sombras desaparecen. Toma los flats con el mismo enfoque y el mismo ángulo de cámara que usaste esa noche.",
        },
        source: 2,
      },
    ],
    sources: [
      {
        title: { en: "Sample lesson: What a flat records", es: "Lección de ejemplo: Qué registra un flat" },
        at: "2:48",
        progress: 0.18,
      },
      {
        title: { en: "Sample lesson: Calibration, step by step", es: "Lección de ejemplo: Calibración paso a paso" },
        at: "21:05",
        progress: 0.7,
        locked: true,
      },
    ],
  },
  {
    id: "off-topic",
    question: { en: "Can you find me a pizza place?", es: "¿Me recomiendas una pizzería?" },
    answer: [
      {
        text: {
          en: "I can't help with that one. I only answer questions about the lessons and about processing your images.",
          es: "Con eso no te puedo ayudar. Solo respondo preguntas sobre las lecciones y sobre cómo procesar tus imágenes.",
        },
      },
      {
        text: {
          en: "If you have an image open, tell me what looks wrong and we can start there.",
          es: "Si tienes una imagen abierta, cuéntame qué se ve mal y empezamos por ahí.",
        },
      },
    ],
    sources: [],
  },
];
