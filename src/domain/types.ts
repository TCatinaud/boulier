export type TypePartie = "quine" | "double-quine" | "carton-plein";

export type Grille = (number | null)[][];

export interface Participant {
  id: string;
  nom: string;
  prenom: string;
  cartons: number;
}

export interface Carton {
  numero: number;
  participantId: string;
  grille: Grille;
}

export interface ConfigPartie {
  type: TypePartie;
  lots: string[];
}

export interface Jeu {
  nom: string;
  creeLe: string;
  participants: Participant[];
  parties: ConfigPartie[];
  cartons: Carton[];
}

export interface BrouillonParticipant {
  id: string;
  nom: string;
  prenom: string;
  cartons: number | null;
}

export interface BrouillonPartie {
  id: string;
  type: TypePartie;
  lots: string[];
}

export interface Brouillon {
  etape: 1 | 2;
  nom: string;
  participants: BrouillonParticipant[];
  parties: BrouillonPartie[];
}

interface BaseEvenement {
  date: string;
  partie: number;
}

export type Evenement =
  | (BaseEvenement & { type: "debut-partie" })
  | (BaseEvenement & { type: "fin-partie" })
  | (BaseEvenement & { type: "boule"; numero: number })
  | (BaseEvenement & { type: "boule-annulee"; numero: number })
  | (BaseEvenement & { type: "gain-detecte"; cartons: number[] })
  | (BaseEvenement & { type: "gagnant-valide"; lot: number; carton: number; nonRetenus: number[] })
  | (BaseEvenement & { type: "rejet"; lot: number; cartons: number[] })
  | (BaseEvenement & { type: "lot-salle"; lot: number })
  | (BaseEvenement & { type: "lot-salle-annule"; lot: number });

export interface Donnees {
  version: 1;
  brouillon: Brouillon | null;
  jeu: Jeu | null;
  journal: Evenement[];
}
