import { useId, useState, type KeyboardEvent } from "react";
import { normaliser } from "../domain/brouillon";
import { Icone } from "../ui/Icone";

export interface ParticipantRecherche {
  id: string;
  nom: string;
  cles: string[];
  cartons: number[];
}

interface Props {
  participants: ParticipantRecherche[];
  selection: string[];
  texte: string;
  onSelection: (ids: string[]) => void;
  onTexte: (texte: string) => void;
}

const MAX_SUGGESTIONS = 8;

function decrireCartons(cartons: number[]): string {
  if (cartons.length === 1) return `carton ${cartons[0]}`;
  const suivis = cartons.every((n, i) => i === 0 || n === cartons[i - 1] + 1);
  return suivis ? `cartons ${cartons[0]} à ${cartons.at(-1)}` : `cartons ${cartons.join(", ")}`;
}

export function RechercheParticipants({ participants, selection, texte, onSelection, onTexte }: Props) {
  const id = useId();
  const [ouverte, setOuverte] = useState(false);
  const [active, setActive] = useState(0);

  const terme = normaliser(texte);
  const choisis = selection.map((s) => participants.find((p) => p.id === s)).filter((p) => p !== undefined);
  const suggestions = participants
    .filter((p) => !selection.includes(p.id) && (!terme || p.cles.some((c) => c.includes(terme))))
    .slice(0, MAX_SUGGESTIONS);
  const visible = ouverte && suggestions.length > 0;
  const indexActif = Math.min(active, suggestions.length - 1);

  const ajouter = (participant: ParticipantRecherche) => {
    onSelection([...selection, participant.id]);
    onTexte("");
    setActive(0);
    setOuverte(false);
  };

  const retirer = (idParticipant: string) => onSelection(selection.filter((s) => s !== idParticipant));

  const auClavier = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!visible) {
        setOuverte(true);
        setActive(0);
        return;
      }
      const pas = e.key === "ArrowDown" ? 1 : -1;
      setActive((indexActif + pas + suggestions.length) % suggestions.length);
    } else if (e.key === "Enter" && visible) {
      e.preventDefault();
      ajouter(suggestions[indexActif]);
    } else if (e.key === "Escape" && visible) {
      e.preventDefault();
      setOuverte(false);
    } else if (e.key === "Backspace" && texte === "" && selection.length) {
      retirer(selection[selection.length - 1]);
    }
  };

  return (
    <div className="relative">
      <div className="flex min-h-11 flex-wrap items-center gap-1.5 rounded-xl border border-trait-fort bg-white px-2 py-1.5 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-focus">
        {choisis.length > 0 && (
          <ul aria-label="Participants filtrés" className="contents">
            {choisis.map((p) => (
              <li key={p.id} className="inline-flex items-center gap-1 rounded-full bg-bleu-pale py-0.5 pr-0.5 pl-3 text-sm font-semibold text-bleu-texte">
                {p.nom}
                <button
                  type="button"
                  aria-label={`Retirer ${p.nom}`}
                  className="inline-flex size-7 items-center justify-center rounded-full hover:bg-white"
                  onClick={() => retirer(p.id)}
                >
                  <Icone nom="croix" taille={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
        <input
          type="text"
          role="combobox"
          aria-label="Rechercher des participants ou un numéro de carton"
          aria-expanded={visible}
          aria-controls={`${id}-liste`}
          aria-autocomplete="list"
          aria-activedescendant={visible ? `${id}-option-${indexActif}` : undefined}
          autoComplete="off"
          placeholder={choisis.length ? "Ajouter un participant" : "Nom, prénom ou n° de carton"}
          className="min-h-8 min-w-40 flex-1 px-1 text-nuit outline-none"
          value={texte}
          onChange={(e) => {
            onTexte(e.target.value);
            setActive(0);
            setOuverte(true);
          }}
          onFocus={() => setOuverte(true)}
          onBlur={() => setOuverte(false)}
          onKeyDown={auClavier}
        />
        {(choisis.length > 0 || texte) && (
          <button
            type="button"
            className="inline-flex size-8 items-center justify-center rounded-lg text-sourdine hover:bg-pale"
            aria-label="Effacer la recherche"
            onClick={() => {
              onSelection([]);
              onTexte("");
            }}
          >
            <Icone nom="croix" taille={16} />
          </button>
        )}
      </div>

      <ul
        id={`${id}-liste`}
        role="listbox"
        aria-label="Participants"
        className={`absolute inset-x-0 top-full z-10 mt-1 max-h-80 overflow-y-auto rounded-xl border border-trait bg-white p-1 shadow-lg ${visible ? "" : "hidden"}`}
      >
        {suggestions.map((p, i) => (
          <li
            key={p.id}
            id={`${id}-option-${i}`}
            role="option"
            aria-selected={i === indexActif}
            className={`flex cursor-pointer items-baseline justify-between gap-3 rounded-lg px-3 py-2.5 ${i === indexActif ? "bg-bleu-pale" : ""}`}
            onMouseDown={(e) => e.preventDefault()}
            onMouseEnter={() => setActive(i)}
            onClick={() => ajouter(p)}
          >
            <span className="font-semibold">{p.nom}</span>
            <span className="text-sm text-sourdine tabular-nums">{decrireCartons(p.cartons)}</span>
          </li>
        ))}
      </ul>
      <p aria-live="polite" className="sr-only">
        {visible ? `${suggestions.length} participant${suggestions.length > 1 ? "s" : ""} proposé${suggestions.length > 1 ? "s" : ""}` : ""}
      </p>
    </div>
  );
}
