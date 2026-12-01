import type { Brouillon, BrouillonParticipant, BrouillonPartie, TypePartie } from "./types";

export function nouvelId(): string {
  const octets = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(octets, (o) => o.toString(16).padStart(2, "0")).join("");
}

export function participantVide(): BrouillonParticipant {
  return { id: nouvelId(), nom: "", prenom: "", cartons: 1 };
}

export function partieParDefaut(type: TypePartie): BrouillonPartie {
  return { id: nouvelId(), type, lots: [""] };
}

export function brouillonVide(): Brouillon {
  return {
    etape: 1,
    nom: "",
    participants: [participantVide()],
    parties: [partieParDefaut("quine"), partieParDefaut("double-quine"), partieParDefaut("carton-plein")],
  };
}

export function brouillonEntame(brouillon: Brouillon): boolean {
  return (
    brouillon.nom.trim() !== "" ||
    brouillon.participants.some((p) => p.nom.trim() !== "" || p.prenom.trim() !== "") ||
    brouillon.parties.some((p) => p.lots.some((l) => l.trim() !== ""))
  );
}

export function redimensionnerLots(lots: string[], nombre: number): string[] {
  const borne = Math.max(1, Math.min(99, Math.floor(nombre)));
  return Array.from({ length: borne }, (_, i) => lots[i] ?? "");
}

export interface ErreursParticipant {
  nom?: string;
  prenom?: string;
  cartons?: string;
}

export const MAX_CARTONS = 500;

export function erreursParticipants(brouillon: Brouillon): Map<string, ErreursParticipant> {
  const erreurs = new Map<string, ErreursParticipant>();
  for (const p of brouillon.participants) {
    const e: ErreursParticipant = {};
    if (!p.nom.trim()) e.nom = "Le nom est obligatoire.";
    if (!p.prenom.trim()) e.prenom = "Le prénom est obligatoire.";
    if (p.cartons === null || !Number.isInteger(p.cartons) || p.cartons < 1) e.cartons = "Au moins 1 carton.";
    else if (p.cartons > MAX_CARTONS) e.cartons = `${MAX_CARTONS} cartons au plus.`;
    if (Object.keys(e).length) erreurs.set(p.id, e);
  }
  return erreurs;
}

export function normaliser(texte: string): string {
  return texte.trim().toLocaleLowerCase("fr").normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/\s+/g, " ");
}

function cleIdentite(p: BrouillonParticipant): string {
  return normaliser(`${p.nom}|${p.prenom}`);
}

export function homonymes(brouillon: Brouillon): Map<string, number[]> {
  const lignesParCle = new Map<string, number[]>();
  brouillon.participants.forEach((p, i) => {
    if (!p.nom.trim() || !p.prenom.trim()) return;
    const cle = cleIdentite(p);
    lignesParCle.set(cle, [...(lignesParCle.get(cle) ?? []), i + 1]);
  });
  const resultat = new Map<string, number[]>();
  brouillon.participants.forEach((p, i) => {
    const lignes = lignesParCle.get(cleIdentite(p));
    if (lignes && lignes.length > 1 && lignes[0] !== i + 1) resultat.set(p.id, lignes);
  });
  return resultat;
}

export function totalCartons(brouillon: Brouillon): number {
  return brouillon.participants.reduce((total, p) => total + (p.cartons && p.cartons > 0 ? p.cartons : 0), 0);
}
