import { describe, expect, it } from "vitest";
import {
  annulerDerniereAction,
  lotGagneEnSalle,
  rejeterGain,
  terminerPartie,
  tirerBoule,
  validerGain,
} from "./actions";
import { manquants } from "./gains";
import { etatJeu, tireesDuCarton } from "./partie";
import type { Carton, Donnees, Grille } from "./types";

const grilleA: Grille = [
  [1, null, 20, null, 40, null, 60, null, 80],
  [null, 11, null, 31, null, 51, null, 71, 81],
  [2, null, 22, 32, null, 52, null, 72, null],
];
const grilleB: Grille = [
  [1, null, 20, null, 40, null, 60, null, 82],
  [null, 12, null, 33, null, 53, null, 73, 83],
  [3, null, 23, 34, null, 54, null, 74, null],
];
const grilleC: Grille = [
  [4, 13, null, 35, null, 55, null, 75, null],
  [null, 14, 24, null, 41, null, 61, null, 84],
  [5, null, 25, null, 42, 56, null, 76, null],
];

function donneesDeTest(lots = ["Panier", "", "Jambon"]): Donnees {
  const cartons: Carton[] = [
    { numero: 1, participantId: "p1", grille: grilleA },
    { numero: 2, participantId: "p2", grille: grilleB },
    { numero: 3, participantId: "p2", grille: grilleC },
  ];
  return {
    version: 1,
    brouillon: null,
    jeu: {
      nom: "Test",
      creeLe: "2026-12-12T19:00:00.000Z",
      participants: [
        { id: "p1", nom: "Bernard", prenom: "Josette", cartons: 1 },
        { id: "p2", nom: "Delmas", prenom: "André", cartons: 2 },
      ],
      parties: [
        { type: "quine", lots },
        { type: "carton-plein", lots: [""] },
      ],
      cartons,
    },
    journal: [{ type: "debut-partie", partie: 0, date: "2026-12-12T19:00:00.000Z" }],
  };
}

function tirer(d: Donnees, ...numeros: number[]): Donnees {
  return numeros.reduce((acc, n) => {
    const r = tirerBoule(acc, n);
    if (!r.donnees) throw new Error(r.erreur);
    return r.donnees;
  }, d);
}

const courante = (d: Donnees) => etatJeu(d.jeu!, d.journal).courante!;

describe("manquants", () => {
  const tirees = new Set([1, 20, 40, 60, 11, 31]);
  it("compte selon le type de partie", () => {
    expect(manquants(grilleA, tirees, "quine")).toBe(1);
    expect(manquants(grilleA, tirees, "double-quine")).toBe(1 + 3);
    expect(manquants(grilleA, tirees, "carton-plein")).toBe(15 - 6);
  });
});

describe("déroulement d'une partie", () => {
  it("refuse les numéros invalides ou déjà sortis", () => {
    const d = tirer(donneesDeTest(), 7);
    expect(tirerBoule(d, 0).erreur).toMatch(/entre 1 et 90/);
    expect(tirerBoule(d, 91).erreur).toMatch(/entre 1 et 90/);
    expect(tirerBoule(d, 7).erreur).toMatch(/déjà sortie/);
  });

  it("détecte plusieurs gagnants sur la même boule et bloque le tirage", () => {
    const d = tirer(donneesDeTest(), 20, 40, 60, 80, 82, 1);
    const p = courante(d);
    expect(p.enAttente).toEqual([1, 2]);
    expect(tirerBoule(d, 50).erreur).toBeDefined();
    expect(d.journal.at(-1)).toMatchObject({ type: "gain-detecte", cartons: [1, 2] });
  });

  it("valider : le gagnant et les non retenus sont démarqués, le lot suivant commence, l'annulation est verrouillée", () => {
    let d = tirer(donneesDeTest(), 20, 40, 60, 80, 82, 1);
    d = validerGain(d, 2);
    const p = courante(d);
    expect(p.demarques.get(2)).toMatchObject({ raison: "gagne", lot: 0 });
    expect(p.demarques.get(1)).toMatchObject({ raison: "non-retenu", lot: 0 });
    expect(tireesDuCarton(p, 2).size).toBe(0);
    expect(tireesDuCarton(p, 3)).toBe(p.tirees);
    expect(p.lotCourant).toBe(1);
    expect(p.enAttente).toEqual([]);
    expect(p.annulable).toBeNull();
    expect(p.boulesVerrouillees).toBe(6);
    expect(annulerDerniereAction(d)).toBe(d);
  });

  it("erreur de saisie : annule la boule et ferme le gain", () => {
    let d = tirer(donneesDeTest(), 20, 40, 60, 80, 82, 1);
    d = annulerDerniereAction(d);
    const p = courante(d);
    expect(p.boules).toEqual([20, 40, 60, 80, 82]);
    expect(p.enAttente).toEqual([]);
  });

  it("les autres cartons gardent leurs marques jusqu'à la fin de la partie ; un carton démarqué peut regagner", () => {
    let d = tirer(donneesDeTest(), 4, 13, 35, 55, 20, 40, 60, 80, 82, 1);
    d = validerGain(d, 1);
    expect(manquants(grilleC, tireesDuCarton(courante(d), 3), "quine")).toBe(1);
    d = tirer(d, 75);
    expect(courante(d).enAttente).toEqual([3]);
    d = validerGain(d, 3);
    d = tirer(d, 11, 31, 51, 71, 81);
    expect(courante(d).enAttente).toEqual([1]);
  });

  it("annuler la boule d'un rejet annule la remise à zéro des cartons rejetés", () => {
    let d = tirer(donneesDeTest(), 20, 40, 60, 80, 82, 1);
    d = rejeterGain(d);
    expect(courante(d).demarques.get(1)?.raison).toBe("rejete");
    expect(courante(d).lotCourant).toBe(0);
    d = tirer(d, 9);
    expect(tireesDuCarton(courante(d), 1)).toEqual(new Set([9]));
    d = annulerDerniereAction(d);
    expect(courante(d).demarques.size).toBe(2);
    d = annulerDerniereAction(d);
    const p = courante(d);
    expect(p.demarques.size).toBe(0);
    expect(p.boules).toEqual([20, 40, 60, 80, 82]);
  });

  it("un lot gagné en salle s'annule et ne bloque pas l'annulation des boules", () => {
    let d = tirer(donneesDeTest(), 7, 8);
    d = lotGagneEnSalle(d);
    expect(courante(d).lotCourant).toBe(1);
    expect(courante(d).annulable).toEqual({ type: "salle", lot: 0 });
    d = annulerDerniereAction(d);
    expect(courante(d).lotCourant).toBe(0);
    expect(courante(d).annulable).toEqual({ type: "boule", numero: 8 });
    expect(d.journal.some((e) => e.type === "lot-salle-annule")).toBe(true);
  });

  it("un gain en attente est reconstruit à partir du journal (rechargement)", () => {
    const d = tirer(donneesDeTest(), 20, 40, 60, 80, 82, 1);
    const recharge: Donnees = JSON.parse(JSON.stringify(d));
    expect(courante(recharge).enAttente).toEqual([1, 2]);
  });

  it("termine la partie quand tous les lots sont attribués, puis passe à la suivante", () => {
    let d = donneesDeTest(["Seul lot"]);
    expect(terminerPartie(d)).toBe(d);
    d = lotGagneEnSalle(d);
    expect(tirerBoule(d, 5).erreur).toBeDefined();
    d = terminerPartie(d);
    const etat = etatJeu(d.jeu!, d.journal);
    expect(etat.parties[0].terminee).toBe(true);
    expect(etat.courante?.index).toBe(1);
    expect(etat.courante?.boules).toEqual([]);
    expect(etat.courante?.demarques.size).toBe(0);
    d = terminerPartie(lotGagneEnSalle(d));
    expect(etatJeu(d.jeu!, d.journal).termine).toBe(true);
  });
});
