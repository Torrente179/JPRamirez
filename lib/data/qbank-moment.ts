import type { Text } from "@/lib/i18n";

/**
 * The number that fills the top of the Projects page. It is the same figure as in
 * QBank's summary in projects.ts; change both together.
 */
export const qbankMoment: { figure: Text; caption: Text; body: Text } = {
  figure: { en: "163,000", es: "163 000" },
  caption: {
    en: "questions answered in QBank's first two weeks",
    es: "preguntas respondidas en las dos primeras semanas de QBank",
  },
  body: {
    en: "QBank is the question bank I built for Obesity Medicine Review. Doctors use it to study for their board exam. It replaced SpeedExam on 1 October 2026, and in those two weeks members spent more than 6,000 hours in tests.",
    es: "QBank es el banco de preguntas que desarrollé para Obesity Medicine Review. Los médicos lo usan para preparar su examen de certificación. Reemplazó a SpeedExam el 1 de octubre de 2026, y en esas dos semanas los miembros pasaron más de 6000 horas haciendo exámenes.",
  },
};
