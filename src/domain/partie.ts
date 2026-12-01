import { manquants } from "./gains";
import type { Carton, ConfigPartie, Evenement, Jeu } from "./types";

export type RaisonHorsJeu = "gagne" | "non-retenu" | "rejete";

export interface HorsJeu {
  raison: RaisonHorsJeu;
  lot: number;
}

export type Action =
  | { type: "boule"; numero: number }
  | { type: "rejet"; lot: number; cartons: number[] }
  | { type: "gain"; lot: number; carton: number; nonRetenus: number[] }
  | { type: "salle"; lot: number };

export interface LotAttribue {
  lot: number;
  carton: number | null;
}

export interface EtatPartie {
  index: number;
  config: ConfigPartie;
  boules: number[];
  tirees: ReadonlySet<number>;
  horsJeu: ReadonlyMap<number, HorsJeu>;
  lotsAttribues: LotAttribue[];
  lotCourant: number;
  tousLotsAttribues: boolean;
  annulable: Extract<Action, { type: "boule" | "salle" }> | null;
  boulesVerrouillees: number;
  enAttente: number[];
  terminee: boolean;
}

function retirerDerniereAction(pile: Action[]) {
  let i = pile.length - 1;
  while (i >= 0 && pile[i].type === "rejet") i--;
  if (i < 0 || pile[i].type === "gain") return;
  pile.splice(i);
}

export function rejouerPartie(index: number, config: ConfigPartie, evenements: Evenement[], cartons: Carton[]): EtatPartie {
  const pile: Action[] = [];
  let terminee = false;
  for (const e of evenements) {
    switch (e.type) {
      case "boule":
        pile.push({ type: "boule", numero: e.numero });
        break;
      case "rejet":
        pile.push({ type: "rejet", lot: e.lot, cartons: e.cartons });
        break;
      case "gagnant-valide":
        pile.push({ type: "gain", lot: e.lot, carton: e.carton, nonRetenus: e.nonRetenus });
        break;
      case "lot-salle":
        pile.push({ type: "salle", lot: e.lot });
        break;
      case "boule-annulee":
      case "lot-salle-annule":
        retirerDerniereAction(pile);
        break;
      case "fin-partie":
        terminee = true;
        break;
    }
  }

  const boules: number[] = [];
  const horsJeu = new Map<number, HorsJeu>();
  const lotsAttribues: LotAttribue[] = [];
  let dernierGain = -1;
  pile.forEach((action, i) => {
    if (action.type === "boule") boules.push(action.numero);
    if (action.type === "rejet") action.cartons.forEach((c) => horsJeu.set(c, { raison: "rejete", lot: action.lot }));
    if (action.type === "gain") {
      horsJeu.set(action.carton, { raison: "gagne", lot: action.lot });
      action.nonRetenus.forEach((c) => horsJeu.set(c, { raison: "non-retenu", lot: action.lot }));
      lotsAttribues.push({ lot: action.lot, carton: action.carton });
      dernierGain = i;
    }
    if (action.type === "salle") lotsAttribues.push({ lot: action.lot, carton: null });
  });

  const tirees = new Set(boules);
  const lotCourant = lotsAttribues.length;
  const tousLotsAttribues = lotCourant >= config.lots.length;

  let i = pile.length - 1;
  while (i >= 0 && pile[i].type === "rejet") i--;
  const candidate = i >= 0 ? pile[i] : null;
  const annulable = !terminee && candidate && candidate.type !== "gain" && candidate.type !== "rejet" ? candidate : null;

  const boulesVerrouillees = pile.slice(0, dernierGain + 1).filter((a) => a.type === "boule").length;

  const enAttente =
    !terminee && !tousLotsAttribues && pile.at(-1)?.type === "boule"
      ? cartons
          .filter((c) => !horsJeu.has(c.numero) && manquants(c.grille, tirees, config.type) === 0)
          .map((c) => c.numero)
      : [];

  return {
    index,
    config,
    boules,
    tirees,
    horsJeu,
    lotsAttribues,
    lotCourant,
    tousLotsAttribues,
    annulable,
    boulesVerrouillees,
    enAttente,
    terminee,
  };
}

export interface EtatJeu {
  parties: EtatPartie[];
  courante: EtatPartie | null;
  termine: boolean;
}

export function etatJeu(jeu: Jeu, journal: Evenement[]): EtatJeu {
  const parties: EtatPartie[] = [];
  jeu.parties.forEach((config, index) => {
    const evenements = journal.filter((e) => e.partie === index);
    if (!evenements.some((e) => e.type === "debut-partie")) return;
    parties.push(rejouerPartie(index, config, evenements, jeu.cartons));
  });
  const courante = parties.find((p) => !p.terminee) ?? null;
  const termine = parties.length === jeu.parties.length && parties.every((p) => p.terminee);
  return { parties, courante, termine };
}

export function libelleLot(config: ConfigPartie, lot: number): string {
  return config.lots[lot]?.trim() || `Lot ${lot + 1}`;
}

export function enteteLot(config: ConfigPartie, lot: number): string {
  const libelle = config.lots[lot]?.trim();
  return `Lot ${lot + 1}/${config.lots.length}${libelle ? ` — ${libelle}` : ""}`;
}
