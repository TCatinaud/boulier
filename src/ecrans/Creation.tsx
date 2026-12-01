import { useRef, useState } from "react";
import { brouillonEntame, erreursParticipants } from "../domain/brouillon";
import { lireSauvegarde, SauvegardeInvalide, type Sauvegarde } from "../domain/sauvegarde";
import type { Brouillon, Donnees } from "../domain/types";
import { Icone } from "../ui/Icone";
import { Logo } from "../ui/Logo";
import { Modale } from "../ui/Modale";
import { bouton } from "../ui/styles";
import { EtapeParticipants } from "./EtapeParticipants";
import { EtapeParties } from "./EtapeParties";

interface Props {
  brouillon: Brouillon;
  onChange: (brouillon: Brouillon) => void;
  onVider: () => void;
  onRestaurer: (donnees: Donnees) => void;
  onCommencer: () => void;
}

type Restauration = { fichier: string } & ({ sauvegarde: Sauvegarde; erreur?: undefined } | { erreur: string; sauvegarde?: undefined });

function resumeSauvegarde({ donnees, exporteLe }: Sauvegarde): string {
  const morceaux: string[] = [];
  if (exporteLe) {
    const d = new Date(exporteLe);
    morceaux.push(`Enregistrée le ${d.toLocaleDateString("fr-FR")} à ${d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`);
  }
  if (donnees.jeu) {
    const { jeu, journal } = donnees;
    morceaux.push(`${jeu.participants.length} participants`, `${jeu.cartons.length} cartons`);
    const debuts = journal.filter((e) => e.type === "debut-partie").length;
    const fins = journal.filter((e) => e.type === "fin-partie").length;
    morceaux.push(fins >= jeu.parties.length ? "jeu terminé" : `partie ${debuts} sur ${jeu.parties.length} en cours`);
  } else if (donnees.brouillon) {
    morceaux.push(`brouillon : ${donnees.brouillon.participants.length} participants`);
  }
  return morceaux.join(" · ");
}

export function Creation({ brouillon, onChange, onVider, onRestaurer, onCommencer }: Props) {
  const fichier = useRef<HTMLInputElement>(null);
  const etape = brouillon.etape === 2 && erreursParticipants(brouillon).size === 0 ? 2 : 1;
  const [vider, setVider] = useState(false);
  const [restauration, setRestauration] = useState<Restauration | null>(null);

  const choisirFichier = () => {
    if (fichier.current) fichier.current.value = "";
    fichier.current?.click();
  };

  const lireFichier = async (f: File) => {
    try {
      const sauvegarde = lireSauvegarde(await f.text());
      if (brouillonEntame(brouillon)) setRestauration({ fichier: f.name, sauvegarde });
      else onRestaurer(sauvegarde.donnees);
    } catch (e) {
      setRestauration({
        fichier: f.name,
        erreur: e instanceof SauvegardeInvalide ? e.message : "Ce fichier n'est pas une sauvegarde du Boulier.",
      });
    }
  };

  return (
    <div className="min-h-screen">
      <header className="bg-nuit text-fond">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex min-h-11 items-center gap-3">
            <Logo />
            <span className="font-titre text-2xl font-extrabold">Le Boulier</span>
          </div>
          <button
            type="button"
            onClick={choisirFichier}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-nuit-clair px-3.5 font-medium hover:bg-nuit-clair"
          >
            <Icone nom="importer" />
            Restaurer une sauvegarde
          </button>
          <input
            ref={fichier}
            type="file"
            accept=".json,application/json"
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void lireFichier(f);
            }}
          />
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 pt-7 pb-12 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ol aria-label="Étapes" className="flex items-center gap-3 font-semibold">
            <li aria-current={etape === 1 ? "step" : undefined} className="flex items-center gap-2">
              <span
                className={`flex size-7 items-center justify-center rounded-full text-sm ${etape === 1 ? "bg-nuit text-white" : "bg-vert text-white"}`}
              >
                {etape === 1 ? "1" : <Icone nom="coche" taille={14} />}
              </span>
              Participants
            </li>
            <li aria-hidden="true" className={`h-0.5 w-8 ${etape === 2 ? "bg-vert" : "bg-trait-fort"}`} />
            <li
              aria-current={etape === 2 ? "step" : undefined}
              className={`flex items-center gap-2 ${etape === 2 ? "" : "text-sourdine"}`}
            >
              <span
                className={`flex size-7 items-center justify-center rounded-full text-sm ${etape === 2 ? "bg-nuit text-white" : "border-2 border-[#7c86a2]"}`}
              >
                2
              </span>
              Parties
            </li>
          </ol>
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-sm text-sourdine">
              <span className="text-vert">
                <Icone nom="coche" taille={16} />
              </span>
              Brouillon enregistré
            </span>
            <button type="button" onClick={() => setVider(true)} className="min-h-11 text-sm font-semibold text-rouge underline-offset-4 hover:underline">
              Vider le brouillon
            </button>
          </div>
        </div>

        {etape === 1 ? (
          <EtapeParticipants
            brouillon={brouillon}
            onChange={(b) => onChange({ ...b, etape: 1 })}
            verifierDesLeDebut={brouillon.etape === 2}
            onSuivant={() => onChange({ ...brouillon, etape: 2 })}
          />
        ) : (
          <EtapeParties brouillon={brouillon} onChange={onChange} onRetour={() => onChange({ ...brouillon, etape: 1 })} onCommencer={onCommencer} />
        )}
      </main>

      <Modale
        ouverte={vider}
        titre="Vider le brouillon ?"
        onFermer={() => setVider(false)}
        actions={
          <>
            <button type="button" className={bouton.secondaire} onClick={() => setVider(false)}>
              Annuler
            </button>
            <button
              type="button"
              className={bouton.danger}
              onClick={() => {
                setVider(false);
                onVider();
              }}
            >
              Vider le brouillon
            </button>
          </>
        }
      >
        <p className="leading-relaxed text-sourdine">
          Le nom du jeu, les {brouillon.participants.length} participants et les {brouillon.parties.length} parties saisis seront effacés.
        </p>
      </Modale>

      <Modale
        ouverte={!!restauration?.sauvegarde}
        titre="Restaurer cette sauvegarde ?"
        largeur="large"
        onFermer={() => setRestauration(null)}
        actions={
          <>
            <button type="button" className={bouton.secondaire} onClick={() => setRestauration(null)}>
              Annuler
            </button>
            <button
              type="button"
              className={bouton.primaire}
              onClick={() => {
                if (restauration?.sauvegarde) onRestaurer(restauration.sauvegarde.donnees);
                setRestauration(null);
              }}
            >
              Remplacer le brouillon
            </button>
          </>
        }
      >
        {restauration?.sauvegarde && (
          <>
            <div className="flex flex-col gap-1 rounded-xl bg-pale px-4 py-3">
              <span className="font-bold break-all">{restauration.fichier}</span>
              <span className="text-sm text-sourdine">{resumeSauvegarde(restauration.sauvegarde)}</span>
            </div>
            <p className="leading-relaxed text-sourdine">Le brouillon en cours sera remplacé par cette sauvegarde.</p>
          </>
        )}
      </Modale>

      <Modale
        ouverte={!!restauration?.erreur}
        alerte
        titre="Fichier illisible"
        onFermer={() => setRestauration(null)}
        actions={
          <>
            <button type="button" className={bouton.secondaire} onClick={() => setRestauration(null)}>
              Fermer
            </button>
            <button
              type="button"
              className={bouton.primaire}
              onClick={() => {
                setRestauration(null);
                choisirFichier();
              }}
            >
              Choisir un autre fichier
            </button>
          </>
        }
      >
        <p className="leading-relaxed text-sourdine">
          « {restauration?.fichier} » : {restauration?.erreur} Rien n'a été modifié. Choisissez le fichier .json exporté depuis le menu d'une
          partie ou l'écran de fin.
        </p>
      </Modale>
    </div>
  );
}
