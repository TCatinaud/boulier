import type { Carton, Grille, Participant } from "./types";

export type Aleatoire = () => number;

export const aleatoireCrypto: Aleatoire = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;

export function bornesColonne(colonne: number): [number, number] {
  if (colonne === 0) return [1, 9];
  if (colonne === 8) return [80, 90];
  return [colonne * 10, colonne * 10 + 9];
}

function melanger<T>(liste: T[], alea: Aleatoire): T[] {
  const copie = liste.slice();
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(alea() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie;
}

function repartirParColonne(alea: Aleatoire): number[] {
  const parColonne = Array<number>(9).fill(1);
  let reste = 6;
  while (reste > 0) {
    const colonne = Math.floor(alea() * 9);
    if (parColonne[colonne] < 3) {
      parColonne[colonne]++;
      reste--;
    }
  }
  return parColonne;
}

function placerLignes(parColonne: number[], alea: Aleatoire): boolean[][] | null {
  const occupation = [0, 1, 2].map(() => Array<boolean>(9).fill(false));
  const parLigne = [0, 0, 0];
  const ordre = melanger([0, 1, 2, 3, 4, 5, 6, 7, 8], alea).sort((a, b) => parColonne[b] - parColonne[a]);
  for (const colonne of ordre) {
    const lignes = melanger([0, 1, 2], alea)
      .filter((ligne) => parLigne[ligne] < 5)
      .sort((a, b) => parLigne[a] - parLigne[b]);
    if (lignes.length < parColonne[colonne]) return null;
    for (const ligne of lignes.slice(0, parColonne[colonne])) {
      occupation[ligne][colonne] = true;
      parLigne[ligne]++;
    }
  }
  return parLigne.every((n) => n === 5) ? occupation : null;
}

export function genererGrille(alea: Aleatoire = aleatoireCrypto): Grille {
  for (;;) {
    const parColonne = repartirParColonne(alea);
    const occupation = placerLignes(parColonne, alea);
    if (!occupation) continue;
    const grille: Grille = [0, 1, 2].map(() => Array<number | null>(9).fill(null));
    for (let colonne = 0; colonne < 9; colonne++) {
      const [min, max] = bornesColonne(colonne);
      const possibles = Array.from({ length: max - min + 1 }, (_, i) => min + i);
      const numeros = melanger(possibles, alea)
        .slice(0, parColonne[colonne])
        .sort((a, b) => a - b);
      let k = 0;
      for (let ligne = 0; ligne < 3; ligne++) {
        if (occupation[ligne][colonne]) grille[ligne][colonne] = numeros[k++];
      }
    }
    return grille;
  }
}

export function numerosDe(grille: Grille): number[] {
  return grille.flat().filter((n): n is number => n !== null);
}

export function genererCartons(participants: Participant[], alea: Aleatoire = aleatoireCrypto): Carton[] {
  const dejaVus = new Set<string>();
  const cartons: Carton[] = [];
  for (const participant of participants) {
    for (let i = 0; i < participant.cartons; i++) {
      let grille: Grille;
      let cle: string;
      do {
        grille = genererGrille(alea);
        cle = numerosDe(grille).join(",");
      } while (dejaVus.has(cle));
      dejaVus.add(cle);
      cartons.push({ numero: cartons.length + 1, participantId: participant.id, grille });
    }
  }
  return cartons;
}
