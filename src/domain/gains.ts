import type { Grille, TypePartie } from "./types";

export function manquantsParLigne(grille: Grille, tirees: ReadonlySet<number>): number[] {
  return grille.map((ligne) => ligne.filter((n) => n !== null && !tirees.has(n)).length);
}

export function manquants(grille: Grille, tirees: ReadonlySet<number>, type: TypePartie): number {
  const lignes = manquantsParLigne(grille, tirees).sort((a, b) => a - b);
  if (type === "quine") return lignes[0];
  if (type === "double-quine") return lignes[0] + lignes[1];
  return lignes[0] + lignes[1] + lignes[2];
}

export function lignesCompletes(grille: Grille, tirees: ReadonlySet<number>): number[] {
  return manquantsParLigne(grille, tirees).flatMap((reste, ligne) => (reste === 0 ? [ligne] : []));
}

export const LIBELLES_TYPE: Record<TypePartie, string> = {
  quine: "Quine",
  "double-quine": "Double quine",
  "carton-plein": "Carton plein",
};
