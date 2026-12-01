import { describe, expect, it } from "vitest";
import { bornesColonne, genererCartons, genererGrille, numerosDe } from "./cartons";

function aleaDeterministe(graine: number) {
  let s = graine;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("genererGrille", () => {
  it("produit des cartons au format français", () => {
    const alea = aleaDeterministe(1);
    for (let n = 0; n < 500; n++) {
      const grille = genererGrille(alea);
      expect(grille).toHaveLength(3);
      grille.forEach((ligne) => {
        expect(ligne).toHaveLength(9);
        expect(ligne.filter((x) => x !== null)).toHaveLength(5);
      });
      for (let colonne = 0; colonne < 9; colonne++) {
        const [min, max] = bornesColonne(colonne);
        const valeurs = grille.map((l) => l[colonne]).filter((x): x is number => x !== null);
        expect(valeurs.length).toBeGreaterThanOrEqual(1);
        valeurs.forEach((v) => {
          expect(v).toBeGreaterThanOrEqual(min);
          expect(v).toBeLessThanOrEqual(max);
        });
        expect([...valeurs].sort((a, b) => a - b)).toEqual(valeurs);
      }
      const numeros = numerosDe(grille);
      expect(new Set(numeros).size).toBe(15);
    }
  });
});

describe("genererCartons", () => {
  it("numérote les cartons de 1 à N dans l'ordre des participants, sans doublon", () => {
    const participants = [
      { id: "a", nom: "A", prenom: "a", cartons: 3 },
      { id: "b", nom: "B", prenom: "b", cartons: 1 },
      { id: "c", nom: "C", prenom: "c", cartons: 600 },
    ];
    const cartons = genererCartons(participants, aleaDeterministe(7));
    expect(cartons.map((c) => c.numero)).toEqual(Array.from({ length: 604 }, (_, i) => i + 1));
    expect(cartons.slice(0, 3).every((c) => c.participantId === "a")).toBe(true);
    expect(cartons[3].participantId).toBe("b");
    const cles = new Set(cartons.map((c) => numerosDe(c.grille).join(",")));
    expect(cles.size).toBe(604);
  });
});
