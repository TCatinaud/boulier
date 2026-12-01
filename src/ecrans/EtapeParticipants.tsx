import { useId, useState } from "react";
import { erreursParticipants, homonymes, MAX_CARTONS, participantVide, totalCartons, type ErreursParticipant } from "../domain/brouillon";
import type { Brouillon, BrouillonParticipant } from "../domain/types";
import { Icone } from "../ui/Icone";
import { bouton, carte, champ, titreSection } from "../ui/styles";

interface Props {
  brouillon: Brouillon;
  onChange: (brouillon: Brouillon) => void;
  onSuivant: () => void;
  verifierDesLeDebut?: boolean;
}

const grilleLigne = "md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_9rem_2.75rem]";

export function EtapeParticipants({ brouillon, onChange, onSuivant, verifierDesLeDebut = false }: Props) {
  const idNom = useId();
  const [verifie, setVerifie] = useState(verifierDesLeDebut);
  const erreurs = verifie ? erreursParticipants(brouillon) : new Map<string, ErreursParticipant>();
  const doublons = homonymes(brouillon);
  const nbErreurs = [...erreurs.values()].reduce((n, e) => n + Object.keys(e).length, 0);

  const modifier = (id: string, maj: Partial<BrouillonParticipant>) =>
    onChange({ ...brouillon, participants: brouillon.participants.map((p) => (p.id === id ? { ...p, ...maj } : p)) });

  const supprimer = (id: string) => {
    const reste = brouillon.participants.filter((p) => p.id !== id);
    onChange({ ...brouillon, participants: reste.length ? reste : [participantVide()] });
  };

  const ajouter = () => {
    const nouveau = participantVide();
    onChange({ ...brouillon, participants: [...brouillon.participants, nouveau] });
    requestAnimationFrame(() => document.getElementById(`nom-${nouveau.id}`)?.focus());
  };

  const suivant = () => {
    const trouvees = erreursParticipants(brouillon);
    setVerifie(true);
    if (trouvees.size === 0) {
      onSuivant();
      return;
    }
    const premiere = brouillon.participants.find((p) => trouvees.has(p.id))!;
    const champ = Object.keys(trouvees.get(premiere.id)!)[0];
    requestAnimationFrame(() => document.getElementById(`${champ}-${premiere.id}`)?.focus());
  };

  const premiereErreur = brouillon.participants.find((p) => erreurs.has(p.id));

  return (
    <>
      <h1 className="font-titre text-3xl font-extrabold tracking-tight sm:text-4xl">Créer un jeu</h1>

      {nbErreurs > 0 && premiereErreur && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border-2 border-rouge bg-rouge-pale px-4 py-3 text-rouge-texte">
          <Icone nom="erreur" taille={22} />
          <p>
            <strong>
              {nbErreurs} erreur{nbErreurs > 1 ? "s" : ""} à corriger avant de continuer.
            </strong>{" "}
            <a href={`#${Object.keys(erreurs.get(premiereErreur.id)!)[0]}-${premiereErreur.id}`} className="underline">
              Aller à la première
            </a>
          </p>
        </div>
      )}

      <div className={`${carte} flex max-w-lg flex-col gap-1.5 px-6 py-5`}>
        <label htmlFor={idNom} className="text-sm font-semibold">
          Nom du jeu <span className="font-normal text-sourdine">(facultatif)</span>
        </label>
        <input
          id={idNom}
          type="text"
          className={champ}
          value={brouillon.nom}
          aria-describedby={`${idNom}-aide`}
          onChange={(e) => onChange({ ...brouillon, nom: e.target.value })}
        />
        <p id={`${idNom}-aide`} className="text-sm text-sourdine">
          Sans nom, le jeu s'appellera « Loto du {new Date().toLocaleDateString("fr-FR")} ».
        </p>
      </div>

      <section aria-labelledby="titre-participants" className={`${carte} flex flex-col gap-3.5 px-4 py-5 sm:px-6`}>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="titre-participants" className={titreSection}>
            Participants
          </h2>
          <span className="text-sourdine">
            {brouillon.participants.length} participant{brouillon.participants.length > 1 ? "s" : ""} · {totalCartons(brouillon)} cartons
          </span>
        </div>

        <div aria-hidden="true" className={`hidden gap-2 border-b border-trait pb-2 text-sm font-semibold text-sourdine md:grid ${grilleLigne}`}>
          <span>Nom</span>
          <span>Prénom</span>
          <span>Nombre de cartons</span>
        </div>

        <ol className="flex flex-col gap-3 md:gap-0">
          {brouillon.participants.map((p, i) => {
            const e = erreurs.get(p.id) ?? {};
            const doublon = doublons.get(p.id);
            const ligne = i + 1;
            return (
              <li key={p.id} className="rounded-xl border border-trait p-3 md:rounded-none md:border-0 md:border-b md:border-pale md:px-0 md:py-1.5">
                <div className={`grid grid-cols-2 items-start gap-2 ${grilleLigne}`}>
                  <p className="col-span-1 self-center text-sm font-bold text-sourdine md:hidden">Participant {ligne}</p>
                  <div className="flex justify-end md:order-last">
                    <button type="button" className={bouton.icone} aria-label={`Supprimer la ligne ${ligne}`} onClick={() => supprimer(p.id)}>
                      <Icone nom="corbeille" />
                    </button>
                  </div>
                  {(
                    [
                      ["nom", "Nom", p.nom],
                      ["prenom", "Prénom", p.prenom],
                    ] as const
                  ).map(([cle, libelle, valeur]) => (
                    <div key={cle} className="flex flex-col gap-1">
                      <label htmlFor={`${cle}-${p.id}`} className="text-sm font-semibold md:sr-only">
                        {libelle}
                        <span className="sr-only">, ligne {ligne}</span>
                      </label>
                      <input
                        id={`${cle}-${p.id}`}
                        type="text"
                        className={champ}
                        value={valeur}
                        aria-invalid={e[cle] ? true : undefined}
                        aria-describedby={e[cle] ? `${cle}-${p.id}-erreur` : undefined}
                        onChange={(ev) => modifier(p.id, { [cle]: ev.target.value })}
                      />
                      {e[cle] && (
                        <p id={`${cle}-${p.id}-erreur`} className="text-sm font-semibold text-rouge">
                          {e[cle]}
                        </p>
                      )}
                    </div>
                  ))}
                  <div className="col-span-2 flex flex-col gap-1 md:col-span-1">
                    <label htmlFor={`cartons-${p.id}`} className="text-sm font-semibold md:sr-only">
                      Nombre de cartons<span className="sr-only">, ligne {ligne}</span>
                    </label>
                    <input
                      id={`cartons-${p.id}`}
                      type="number"
                      min={1}
                      max={MAX_CARTONS}
                      inputMode="numeric"
                      className={`${champ} tabular-nums`}
                      value={p.cartons ?? ""}
                      aria-invalid={e.cartons ? true : undefined}
                      aria-describedby={e.cartons ? `cartons-${p.id}-erreur` : undefined}
                      onChange={(ev) => modifier(p.id, { cartons: ev.target.value === "" ? null : Number(ev.target.value) })}
                    />
                    {e.cartons && (
                      <p id={`cartons-${p.id}-erreur`} className="text-sm font-semibold text-rouge">
                        {e.cartons}
                      </p>
                    )}
                  </div>
                </div>
                {doublon && (
                  <p className="mt-2 flex items-center gap-2 rounded-lg bg-alerte-pale px-3 py-2 text-sm text-alerte-texte">
                    <Icone nom="attention" />
                    {p.prenom.trim()} {p.nom.trim()} apparaît plusieurs fois (lignes {doublon.join(", ")}). Si ce sont des personnes
                    différentes, vous pouvez continuer.
                  </p>
                )}
              </li>
            );
          })}
        </ol>

        <button type="button" className={bouton.ajout} onClick={ajouter}>
          <Icone nom="plus" />
          Ajouter un participant
        </button>
      </section>

      <div className="flex justify-end">
        <button type="button" className={`${bouton.primaire} min-h-13 px-6 text-lg`} onClick={suivant}>
          Suivant
          <Icone nom="suivant" taille={20} />
        </button>
      </div>
    </>
  );
}
