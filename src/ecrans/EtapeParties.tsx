import { useState } from "react";
import { partieParDefaut, redimensionnerLots, totalCartons } from "../domain/brouillon";
import { LIBELLES_TYPE } from "../domain/gains";
import type { Brouillon, BrouillonPartie, TypePartie } from "../domain/types";
import { Icone } from "../ui/Icone";
import { Modale } from "../ui/Modale";
import { bouton, carte, champ, titreSection } from "../ui/styles";

interface Props {
  brouillon: Brouillon;
  onChange: (brouillon: Brouillon) => void;
  onRetour: () => void;
  onCommencer: () => void;
}

const grilleLigne = "md:grid-cols-[3.5rem_12rem_8rem_minmax(0,1fr)_2.75rem]";

export function EtapeParties({ brouillon, onChange, onRetour, onCommencer }: Props) {
  const [confirmer, setConfirmer] = useState(false);
  const nbLots = brouillon.parties.reduce((n, p) => n + p.lots.length, 0);
  const nbCartons = totalCartons(brouillon);

  const modifier = (id: string, maj: Partial<BrouillonPartie>) =>
    onChange({ ...brouillon, parties: brouillon.parties.map((p) => (p.id === id ? { ...p, ...maj } : p)) });

  return (
    <>
      <div>
        <h1 className="font-titre text-3xl font-extrabold tracking-tight sm:text-4xl">{brouillon.nom.trim() || "Créer un jeu"}</h1>
        <p className="mt-1 text-sourdine">Les parties se jouent dans cet ordre. Le libellé d'un lot est facultatif.</p>
      </div>

      <section aria-labelledby="titre-parties" className={`${carte} flex flex-col gap-3.5 px-4 py-5 sm:px-6`}>
        <h2 id="titre-parties" className={titreSection}>
          Parties
        </h2>
        <div aria-hidden="true" className={`hidden gap-2 border-b border-trait pb-2 text-sm font-semibold text-sourdine md:grid ${grilleLigne}`}>
          <span>Partie</span>
          <span>Type</span>
          <span>Nombre de lots</span>
          <span>
            Libellés des lots <span className="font-normal">(facultatifs)</span>
          </span>
        </div>
        <ol className="flex flex-col gap-3 md:gap-0">
          {brouillon.parties.map((p, i) => {
            const n = i + 1;
            return (
              <li key={p.id} className="rounded-xl border border-trait p-3 md:rounded-none md:border-0 md:border-b md:border-pale md:px-0 md:py-2">
                <div className={`grid grid-cols-2 items-start gap-2 ${grilleLigne}`}>
                  <p className="self-center font-titre text-xl font-bold">
                    <span className="md:hidden">Partie </span>
                    {n}
                  </p>
                  <div className="flex justify-end md:order-last">
                    <button
                      type="button"
                      className={bouton.icone}
                      aria-label={`Supprimer la partie ${n}`}
                      disabled={brouillon.parties.length === 1}
                      onClick={() => onChange({ ...brouillon, parties: brouillon.parties.filter((x) => x.id !== p.id) })}
                    >
                      <Icone nom="corbeille" />
                    </button>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor={`type-${p.id}`} className="text-sm font-semibold md:sr-only">
                      Type<span className="sr-only"> de la partie {n}</span>
                    </label>
                    <select
                      id={`type-${p.id}`}
                      className={champ}
                      value={p.type}
                      onChange={(e) => modifier(p.id, { type: e.target.value as TypePartie })}
                    >
                      {Object.entries(LIBELLES_TYPE).map(([valeur, libelle]) => (
                        <option key={valeur} value={valeur}>
                          {libelle}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor={`lots-${p.id}`} className="text-sm font-semibold md:sr-only">
                      Nombre de lots<span className="sr-only">, partie {n}</span>
                    </label>
                    <ChampNombreLots
                      id={`lots-${p.id}`}
                      nombre={p.lots.length}
                      onChange={(nombre) => modifier(p.id, { lots: redimensionnerLots(p.lots, nombre) })}
                    />
                  </div>
                  <fieldset className="col-span-2 md:col-span-1">
                    <legend className="mb-1 text-sm font-semibold md:sr-only">
                      Libellés des lots (facultatifs)<span className="sr-only">, partie {n}</span>
                    </legend>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {p.lots.map((libelle, j) => (
                        <input
                          key={j}
                          type="text"
                          className={champ}
                          aria-label={`Lot ${j + 1}`}
                          placeholder={`Lot ${j + 1}`}
                          value={libelle}
                          onChange={(e) => modifier(p.id, { lots: p.lots.map((l, k) => (k === j ? e.target.value : l)) })}
                        />
                      ))}
                    </div>
                  </fieldset>
                </div>
              </li>
            );
          })}
        </ol>
        <button
          type="button"
          className={bouton.ajout}
          onClick={() => onChange({ ...brouillon, parties: [...brouillon.parties, partieParDefaut("quine")] })}
        >
          <Icone nom="plus" />
          Ajouter une partie
        </button>
      </section>

      <div className="flex flex-wrap justify-between gap-3">
        <button type="button" className={`${bouton.secondaire} min-h-13 px-5`} onClick={onRetour}>
          <Icone nom="precedent" taille={20} />
          Retour aux participants
        </button>
        <button type="button" className={`${bouton.primaire} min-h-13 px-6 text-lg`} onClick={() => setConfirmer(true)}>
          Commencer le jeu
        </button>
      </div>

      <Modale
        ouverte={confirmer}
        titre="Commencer le jeu ?"
        largeur="large"
        onFermer={() => setConfirmer(false)}
        actions={
          <>
            <button type="button" className={bouton.secondaire} onClick={() => setConfirmer(false)}>
              Revenir
            </button>
            <button type="button" className={bouton.primaire} onClick={onCommencer}>
              Générer les cartons et commencer
            </button>
          </>
        }
      >
        <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {(
            [
              ["participants", brouillon.participants.length],
              ["cartons", nbCartons],
              ["parties", brouillon.parties.length],
              ["lots", nbLots],
            ] as const
          ).map(([libelle, valeur]) => (
            <div key={libelle} className="flex flex-col-reverse gap-0.5 rounded-xl bg-pale p-3.5">
              <dt className="text-sm text-sourdine">{libelle}</dt>
              <dd className="font-titre text-3xl font-extrabold">{valeur}</dd>
            </div>
          ))}
        </dl>
        <p className="leading-relaxed text-sourdine">
          Les cartons vont être générés. Ensuite, on ne pourra plus ajouter de participant ni changer le nombre de cartons.
        </p>
      </Modale>
    </>
  );
}

function ChampNombreLots({ id, nombre, onChange }: { id: string; nombre: number; onChange: (nombre: number) => void }) {
  const [saisie, setSaisie] = useState<string | null>(null);

  return (
    <input
      id={id}
      type="number"
      min={1}
      max={99}
      inputMode="numeric"
      className={`${champ} tabular-nums`}
      value={saisie ?? nombre}
      onChange={(e) => {
        const valeur = e.target.value;
        const n = Number(valeur);
        if (valeur !== "" && Number.isInteger(n) && n >= 1) {
          onChange(n);
          setSaisie(n > 99 ? null : valeur);
        } else {
          setSaisie(valeur);
        }
      }}
      onBlur={() => setSaisie(null)}
    />
  );
}
