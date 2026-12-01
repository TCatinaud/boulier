import { useCallback, useEffect, useMemo, useState } from "react";
import {
  annulerDerniereAction,
  creerJeu,
  lotGagneEnSalle,
  rejeterGain,
  terminerPartie,
  tirerBoule,
  validerGain,
} from "./domain/actions";
import { brouillonVide } from "./domain/brouillon";
import { csvJournal, csvParticipants, nomFichier } from "./domain/exports";
import { etatJeu } from "./domain/partie";
import { donneesVides } from "./domain/sauvegarde";
import type { Donnees } from "./domain/types";
import { Creation } from "./ecrans/Creation";
import { Fin } from "./ecrans/Fin";
import { ModaleSuppression } from "./ecrans/ModaleSuppression";
import { Partie, type ActionsPartie } from "./ecrans/Partie";
import { charger, demanderStockagePersistant, effacer, enregistrer, exporterSauvegarde, telecharger } from "./stockage";
import { Modale } from "./ui/Modale";
import { bouton } from "./ui/styles";
import { useOngletUnique } from "./useOngletUnique";

function avecBrouillon(donnees: Donnees): Donnees {
  return donnees.jeu || donnees.brouillon ? donnees : { ...donnees, brouillon: brouillonVide() };
}

export default function App() {
  const [initial] = useState(charger);
  const [donnees, setDonnees] = useState(() => avecBrouillon(initial.donnees));
  const [illisibles, setIllisibles] = useState(initial.illisibles);
  const [echecEnregistrement, setEchecEnregistrement] = useState(false);
  const [suppression, setSuppression] = useState(false);

  const recharger = useCallback(() => {
    const lu = charger();
    setDonnees(avecBrouillon(lu.donnees));
    setIllisibles(lu.illisibles);
  }, []);
  const { bloque, reprendre } = useOngletUnique(recharger);

  useEffect(demanderStockagePersistant, []);

  const appliquer = (suivantes: Donnees) => {
    if (bloque || illisibles) return;
    setDonnees(suivantes);
    try {
      enregistrer(suivantes);
      setEchecEnregistrement(false);
    } catch {
      setEchecEnregistrement(true);
    }
  };

  const etat = useMemo(() => (donnees.jeu ? etatJeu(donnees.jeu, donnees.journal) : null), [donnees]);

  const supprimer = (sauvegarder: boolean) => {
    if (sauvegarder) exporterSauvegarde(donnees);
    effacer();
    setSuppression(false);
    setDonnees({ ...donneesVides(), brouillon: brouillonVide() });
  };

  let ecran;
  if (!donnees.jeu || !etat) {
    const brouillon = donnees.brouillon ?? brouillonVide();
    ecran = (
      <Creation
        brouillon={brouillon}
        onChange={(b) => appliquer({ ...donnees, brouillon: b })}
        onVider={() => appliquer({ ...donnees, brouillon: brouillonVide() })}
        onRestaurer={appliquer}
        onCommencer={() => appliquer(creerJeu({ ...donnees, brouillon }))}
      />
    );
  } else if (etat.termine || !etat.courante) {
    const jeu = donnees.jeu;
    ecran = (
      <Fin
        jeu={jeu}
        journal={donnees.journal}
        etat={etat}
        onExporterSauvegarde={() => exporterSauvegarde(donnees)}
        onExporterParticipants={() => telecharger(nomFichier(jeu, "participants", "csv"), csvParticipants(jeu, donnees.journal), "text/csv")}
        onExporterJournal={() => telecharger(nomFichier(jeu, "journal", "csv"), csvJournal(jeu, donnees.journal), "text/csv")}
        onSupprimer={() => setSuppression(true)}
      />
    );
  } else {
    const actions: ActionsPartie = {
      tirer: (numero) => {
        const resultat = tirerBoule(donnees, numero);
        if (resultat.donnees) appliquer(resultat.donnees);
        return resultat.erreur;
      },
      annuler: () => appliquer(annulerDerniereAction(donnees)),
      rejeter: () => appliquer(rejeterGain(donnees)),
      valider: (carton) => appliquer(validerGain(donnees, carton)),
      salle: () => appliquer(lotGagneEnSalle(donnees)),
      terminer: () => appliquer(terminerPartie(donnees)),
      exporter: () => exporterSauvegarde(donnees),
      supprimer: () => setSuppression(true),
    };
    ecran = <Partie key={etat.courante.index} jeu={donnees.jeu} partie={etat.courante} actions={actions} />;
  }

  return (
    <>
      <div inert={bloque || !!illisibles}>{ecran}</div>

      <ModaleSuppression ouverte={suppression} onFermer={() => setSuppression(false)} onSupprimer={supprimer} />

      <Modale
        ouverte={echecEnregistrement}
        alerte
        titre="Enregistrement impossible"
        onFermer={() => setEchecEnregistrement(false)}
        actions={
          <>
            <button type="button" className={bouton.secondaire} onClick={() => setEchecEnregistrement(false)}>
              Fermer
            </button>
            <button type="button" className={bouton.primaire} onClick={() => exporterSauvegarde(donnees)}>
              Exporter la sauvegarde
            </button>
          </>
        }
      >
        <p className="leading-relaxed text-sourdine">
          Le navigateur refuse d'enregistrer (stockage plein ou bloqué). La dernière action n'est pas sauvegardée sur cet appareil : exportez la
          sauvegarde maintenant pour ne rien perdre.
        </p>
      </Modale>

      <Modale
        ouverte={!!illisibles && !bloque}
        alerte
        titre="Données enregistrées illisibles"
        actions={
          <>
            <button type="button" className={bouton.dangerContour} onClick={() => setIllisibles(null)}>
              Repartir de zéro
            </button>
            <button
              type="button"
              className={bouton.primaire}
              onClick={() => illisibles && telecharger(nomFichier(null, "illisible", "json"), illisibles.brut, "application/json")}
            >
              Télécharger les données
            </button>
          </>
        }
      >
        <p className="leading-relaxed text-sourdine">
          {illisibles?.raison} Rien n'a été modifié. Téléchargez les données pour les garder, puis repartez de zéro : elles seront remplacées
          dès la première saisie.
        </p>
      </Modale>

      <Modale
        ouverte={bloque}
        alerte
        titre="Le Boulier est déjà ouvert"
        actions={
          <button type="button" className={bouton.secondaire} onClick={reprendre}>
            Utiliser cet onglet à la place
          </button>
        }
      >
        <p className="leading-relaxed text-sourdine">
          Il est ouvert dans un autre onglet ou une autre fenêtre de ce navigateur. Pour ne pas mélanger les données, continuez dans celui-là et
          fermez celui-ci.
        </p>
      </Modale>
    </>
  );
}
