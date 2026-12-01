import { LIBELLES_TYPE } from "./gains";
import { etatJeu, libelleLot } from "./partie";
import type { ConfigPartie, Evenement, Jeu } from "./types";

export function slug(texte: string): string {
  return (
    texte
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "loto"
  );
}

export function nomFichier(jeu: Jeu | null, suffixe: string, extension: string, date = new Date()): string {
  const jour = [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
  const base = slug(jeu?.nom ?? "brouillon");
  return `${base}_${jour}${suffixe ? `_${suffixe}` : ""}.${extension}`;
}

function cellule(valeur: string | number): string {
  const brut = String(valeur);
  const texte = /^[=+\-@\t\r]/.test(brut) ? `'${brut}` : brut;
  return /[;"\n\r]/.test(texte) ? `"${texte.replace(/"/g, '""')}"` : texte;
}

function csv(lignes: (string | number)[][]): string {
  return "﻿" + lignes.map((l) => l.map(cellule).join(";")).join("\r\n") + "\r\n";
}

export interface LotGagne {
  partie: number;
  lot: number;
  libelle: string;
  carton: number;
}

export function lotsParParticipant(jeu: Jeu, journal: Evenement[]): Map<string, LotGagne[]> {
  const resultat = new Map<string, LotGagne[]>();
  for (const partie of etatJeu(jeu, journal).parties) {
    for (const { lot, carton } of partie.lotsAttribues) {
      if (carton === null) continue;
      const participantId = jeu.cartons.find((c) => c.numero === carton)?.participantId;
      if (!participantId) continue;
      const lots = resultat.get(participantId) ?? [];
      lots.push({ partie: partie.index, lot, libelle: libelleLot(partie.config, lot), carton });
      resultat.set(participantId, lots);
    }
  }
  return resultat;
}

export function decrireLot(l: LotGagne): string {
  return `Partie ${l.partie + 1}, lot ${l.lot + 1} — ${l.libelle} (carton ${l.carton})`;
}

export function csvParticipants(jeu: Jeu, journal: Evenement[]): string {
  const lots = lotsParParticipant(jeu, journal);
  return csv([
    ["Nom", "Prénom", "Cartons", "Lots gagnés"],
    ...jeu.participants.map((p) => [p.nom, p.prenom, p.cartons, (lots.get(p.id) ?? []).map(decrireLot).join(" | ")]),
  ]);
}

function nomTitulaire(jeu: Jeu, carton: number): string {
  const id = jeu.cartons.find((c) => c.numero === carton)?.participantId;
  const p = jeu.participants.find((x) => x.id === id);
  return p ? `${p.prenom} ${p.nom}` : "";
}

function nomLot(config: ConfigPartie, lot: number): string {
  const libelle = config.lots[lot]?.trim();
  return `lot ${lot + 1}${libelle ? ` — ${libelle}` : ""}`;
}

function listeCartons(cartons: number[]): string {
  if (cartons.length === 1) return `carton ${cartons[0]}`;
  return `cartons ${cartons.slice(0, -1).join(", ")} et ${cartons.at(-1)}`;
}

export function decrireEvenement(e: Evenement, jeu: Jeu): string {
  const config = jeu.parties[e.partie];
  switch (e.type) {
    case "debut-partie":
      return `Début de la partie (${LIBELLES_TYPE[config.type].toLowerCase()})`;
    case "fin-partie":
      return "Fin de la partie";
    case "boule":
      return `Boule ${e.numero} tirée`;
    case "boule-annulee":
      return `Boule ${e.numero} annulée`;
    case "gain-detecte":
      return `Gain détecté : ${listeCartons(e.cartons)}`;
    case "gagnant-valide":
      return `Gagnant validé : carton ${e.carton} (${nomTitulaire(jeu, e.carton)}), ${nomLot(config, e.lot)}${
        e.nonRetenus.length ? ` ; non retenu${e.nonRetenus.length > 1 ? "s" : ""} : ${listeCartons(e.nonRetenus)}` : ""
      }`;
    case "rejet":
      return `Rejeté${e.cartons.length > 1 ? "s" : ""} : ${listeCartons(e.cartons)} (lot ${e.lot + 1})`;
    case "lot-salle":
      return `${nomLot(config, e.lot).replace("lot", "Lot")} gagné en salle`;
    case "lot-salle-annule":
      return `Lot ${e.lot + 1} gagné en salle annulé`;
  }
}

export function heure(date: string): string {
  return new Date(date).toLocaleTimeString("fr-FR");
}

export function csvJournal(jeu: Jeu, journal: Evenement[]): string {
  return csv([
    ["Date", "Heure", "Partie", "Événement"],
    ...journal.map((e) => [new Date(e.date).toLocaleDateString("fr-FR"), heure(e.date), e.partie + 1, decrireEvenement(e, jeu)]),
  ]);
}

