import { erreursParticipants } from "./brouillon";
import { aleatoireCrypto, genererCartons, type Aleatoire } from "./cartons";
import { etatJeu, type EtatPartie } from "./partie";
import type { Donnees, Evenement, Jeu } from "./types";

const maintenant = () => new Date().toISOString();

export function nomParDefaut(date: Date): string {
  return `Loto du ${date.toLocaleDateString("fr-FR")}`;
}

export function creerJeu(donnees: Donnees, alea: Aleatoire = aleatoireCrypto, date = new Date()): Donnees {
  const brouillon = donnees.brouillon;
  if (!brouillon || erreursParticipants(brouillon).size > 0) return donnees;
  const participants = brouillon.participants.map((p) => ({
    id: p.id,
    nom: p.nom.trim(),
    prenom: p.prenom.trim(),
    cartons: p.cartons ?? 1,
  }));
  const jeu: Jeu = {
    nom: brouillon.nom.trim() || nomParDefaut(date),
    creeLe: date.toISOString(),
    participants,
    parties: brouillon.parties.map((p) => ({ type: p.type, lots: p.lots.map((l) => l.trim()) })),
    cartons: genererCartons(participants, alea),
  };
  return {
    ...donnees,
    brouillon: null,
    jeu,
    journal: [{ type: "debut-partie", partie: 0, date: date.toISOString() }],
  };
}

function partieCourante(donnees: Donnees): EtatPartie | null {
  return donnees.jeu ? etatJeu(donnees.jeu, donnees.journal).courante : null;
}

function ajouter(donnees: Donnees, ...evenements: Evenement[]): Donnees {
  return { ...donnees, journal: [...donnees.journal, ...evenements] };
}

export type ResultatTirage = { donnees: Donnees; erreur?: undefined } | { donnees?: undefined; erreur: string };

export function peutTirer(partie: EtatPartie): boolean {
  return !partie.terminee && !partie.tousLotsAttribues && partie.enAttente.length === 0;
}

export function tirerBoule(donnees: Donnees, numero: number): ResultatTirage {
  const partie = partieCourante(donnees);
  if (!partie || !peutTirer(partie)) return { erreur: "Aucune boule ne peut être tirée pour le moment." };
  if (!Number.isInteger(numero) || numero < 1 || numero > 90) return { erreur: "Entrez un numéro entre 1 et 90." };
  if (partie.tirees.has(numero)) return { erreur: `La boule ${numero} est déjà sortie.` };
  const date = maintenant();
  const suivant = ajouter(donnees, { type: "boule", partie: partie.index, numero, date });
  const apres = partieCourante(suivant);
  if (apres && apres.enAttente.length > 0) {
    return { donnees: ajouter(suivant, { type: "gain-detecte", partie: partie.index, cartons: apres.enAttente, date }) };
  }
  return { donnees: suivant };
}

export function annulerDerniereAction(donnees: Donnees): Donnees {
  const partie = partieCourante(donnees);
  const action = partie?.annulable;
  if (!partie || !action) return donnees;
  const date = maintenant();
  if (action.type === "boule") return ajouter(donnees, { type: "boule-annulee", partie: partie.index, numero: action.numero, date });
  return ajouter(donnees, { type: "lot-salle-annule", partie: partie.index, lot: action.lot, date });
}

export function rejeterGain(donnees: Donnees): Donnees {
  const partie = partieCourante(donnees);
  if (!partie || partie.enAttente.length === 0) return donnees;
  return ajouter(donnees, { type: "rejet", partie: partie.index, lot: partie.lotCourant, cartons: partie.enAttente, date: maintenant() });
}

export function validerGain(donnees: Donnees, carton: number): Donnees {
  const partie = partieCourante(donnees);
  if (!partie || !partie.enAttente.includes(carton)) return donnees;
  return ajouter(donnees, {
    type: "gagnant-valide",
    partie: partie.index,
    lot: partie.lotCourant,
    carton,
    nonRetenus: partie.enAttente.filter((c) => c !== carton),
    date: maintenant(),
  });
}

export function lotGagneEnSalle(donnees: Donnees): Donnees {
  const partie = partieCourante(donnees);
  if (!partie || !peutTirer(partie)) return donnees;
  return ajouter(donnees, { type: "lot-salle", partie: partie.index, lot: partie.lotCourant, date: maintenant() });
}

export function terminerPartie(donnees: Donnees): Donnees {
  const partie = partieCourante(donnees);
  if (!donnees.jeu || !partie || !partie.tousLotsAttribues || partie.enAttente.length > 0) return donnees;
  const date = maintenant();
  const fin: Evenement = { type: "fin-partie", partie: partie.index, date };
  const suivante = partie.index + 1;
  if (suivante < donnees.jeu.parties.length) {
    return ajouter(donnees, fin, { type: "debut-partie", partie: suivante, date });
  }
  return ajouter(donnees, fin);
}
