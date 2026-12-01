import { useId, useState } from "react";
import { Modale } from "../ui/Modale";
import { bouton, champ } from "../ui/styles";

const MOT = "SUPPRIMER";

interface Props {
  ouverte: boolean;
  onFermer: () => void;
  onSupprimer: (sauvegarder: boolean) => void;
}

export function ModaleSuppression({ ouverte, onFermer, onSupprimer }: Props) {
  const id = useId();
  const [saisie, setSaisie] = useState("");
  const confirme = saisie.trim().toLocaleUpperCase("fr") === MOT;
  const fermer = () => {
    setSaisie("");
    onFermer();
  };

  return (
    <Modale
      ouverte={ouverte}
      titre="Supprimer le jeu ?"
      onFermer={fermer}
      actions={
        <>
          <button type="button" className={bouton.secondaire} onClick={fermer}>
            Annuler
          </button>
          <button
            type="button"
            className={bouton.dangerContour}
            disabled={!confirme}
            onClick={() => {
              setSaisie("");
              onSupprimer(false);
            }}
          >
            Supprimer
          </button>
          <button
            type="button"
            className={bouton.danger}
            disabled={!confirme}
            onClick={() => {
              setSaisie("");
              onSupprimer(true);
            }}
          >
            Télécharger la sauvegarde et supprimer
          </button>
        </>
      }
    >
      <p className="leading-relaxed text-sourdine">
        Les participants, les cartons, les parties et l'historique seront effacés de cet appareil. Vous pouvez télécharger une sauvegarde JSON juste avant.
      </p>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={id} className="font-semibold">
          Pour confirmer, tapez <strong className="font-extrabold">{MOT}</strong>
        </label>
        <input id={id} type="text" autoComplete="off" className={`${champ} text-lg tracking-wide`} value={saisie} onChange={(e) => setSaisie(e.target.value)} />
      </div>
    </Modale>
  );
}
