import type { Donnees } from "./types";

export const VERSION_SCHEMA = 1;
const APPLICATION = "le-boulier";

export function donneesVides(): Donnees {
  return { version: 1, brouillon: null, jeu: null, journal: [] };
}

export class SauvegardeInvalide extends Error {}

export interface Sauvegarde {
  donnees: Donnees;
  exporteLe: string | null;
}

function estObjet(valeur: unknown): valeur is Record<string, unknown> {
  return typeof valeur === "object" && valeur !== null && !Array.isArray(valeur);
}

function migrer(brut: Record<string, unknown>): Donnees {
  const version = brut.version;
  if (typeof version !== "number" || version < 1) throw new SauvegardeInvalide("Version inconnue.");
  if (version > VERSION_SCHEMA) throw new SauvegardeInvalide("Sauvegarde faite avec une version plus récente du Boulier.");
  const jeu = brut.jeu ?? null;
  const brouillon = brut.brouillon ?? null;
  const journal = brut.journal ?? [];
  if (jeu !== null && !(estObjet(jeu) && Array.isArray(jeu.cartons) && Array.isArray(jeu.parties) && Array.isArray(jeu.participants))) {
    throw new SauvegardeInvalide("Jeu illisible.");
  }
  if (brouillon !== null && !(estObjet(brouillon) && Array.isArray(brouillon.participants) && Array.isArray(brouillon.parties))) {
    throw new SauvegardeInvalide("Brouillon illisible.");
  }
  if (!Array.isArray(journal)) throw new SauvegardeInvalide("Journal illisible.");
  return { version: 1, jeu, brouillon, journal } as Donnees;
}

export function lireDonnees(texte: string | null): Donnees {
  if (!texte) return donneesVides();
  const brut: unknown = JSON.parse(texte);
  if (!estObjet(brut)) throw new SauvegardeInvalide("Données illisibles.");
  return migrer(brut);
}

export function lireSauvegarde(texte: string): Sauvegarde {
  let brut: unknown;
  try {
    brut = JSON.parse(texte);
  } catch {
    throw new SauvegardeInvalide("Ce fichier n'est pas une sauvegarde du Boulier.");
  }
  if (!estObjet(brut) || brut.application !== APPLICATION) {
    throw new SauvegardeInvalide("Ce fichier n'est pas une sauvegarde du Boulier.");
  }
  const donnees = migrer(brut);
  if (!donnees.jeu && !donnees.brouillon) throw new SauvegardeInvalide("Cette sauvegarde est vide.");
  return { donnees, exporteLe: typeof brut.exporteLe === "string" ? brut.exporteLe : null };
}

export function ecrireSauvegarde(donnees: Donnees, date = new Date()): string {
  return JSON.stringify({ application: APPLICATION, exporteLe: date.toISOString(), ...donnees });
}
