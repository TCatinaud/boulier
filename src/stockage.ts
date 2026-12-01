import { nomFichier } from "./domain/exports";
import { donneesVides, ecrireSauvegarde, lireDonnees, SauvegardeInvalide } from "./domain/sauvegarde";
import type { Donnees } from "./domain/types";

export const CLE = "le-boulier";

export interface DonneesIllisibles {
  brut: string;
  raison: string;
}

export function charger(): { donnees: Donnees; illisibles: DonneesIllisibles | null } {
  let brut: string | null;
  try {
    brut = localStorage.getItem(CLE);
  } catch {
    return { donnees: donneesVides(), illisibles: null };
  }
  try {
    return { donnees: lireDonnees(brut), illisibles: null };
  } catch (e) {
    const raison = e instanceof SauvegardeInvalide ? e.message : "Les données enregistrées sont abîmées.";
    return { donnees: donneesVides(), illisibles: { brut: brut ?? "", raison } };
  }
}

export function enregistrer(donnees: Donnees) {
  localStorage.setItem(CLE, JSON.stringify(donnees));
}

export function effacer() {
  localStorage.removeItem(CLE);
}

export function demanderStockagePersistant() {
  if (location.protocol.startsWith("http")) navigator.storage?.persist?.().catch(() => {});
}

export function telecharger(nom: string, contenu: string, type: string) {
  const url = URL.createObjectURL(new Blob([contenu], { type }));
  const lien = document.createElement("a");
  lien.href = url;
  lien.download = nom;
  document.body.append(lien);
  lien.click();
  lien.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exporterSauvegarde(donnees: Donnees) {
  telecharger(nomFichier(donnees.jeu, "", "json"), ecrireSauvegarde(donnees), "application/json");
}
