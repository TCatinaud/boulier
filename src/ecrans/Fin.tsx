import { useMemo } from "react";
import { decrireEvenement, decrireLot, heure, lotsParParticipant } from "../domain/exports";
import type { EtatJeu } from "../domain/partie";
import type { Evenement, Jeu } from "../domain/types";
import { Icone } from "../ui/Icone";
import { Logo } from "../ui/Logo";
import { bouton, carte, titreSection } from "../ui/styles";

interface Props {
  jeu: Jeu;
  journal: Evenement[];
  etat: EtatJeu;
  onExporterSauvegarde: () => void;
  onExporterParticipants: () => void;
  onExporterJournal: () => void;
  onSupprimer: () => void;
}

export function Fin({ jeu, journal, etat, onExporterSauvegarde, onExporterParticipants, onExporterJournal, onSupprimer }: Props) {
  const lots = useMemo(() => lotsParParticipant(jeu, journal), [jeu, journal]);
  const attribues = etat.parties.flatMap((p) => p.lotsAttribues);
  const enSalle = attribues.filter((l) => l.carton === null).length;

  return (
    <div className="min-h-screen">
      <header className="bg-nuit text-fond">
        <div className="mx-auto flex min-h-11 max-w-5xl items-center gap-3 px-4 py-2.5 sm:px-6">
          <Logo taille={32} />
          <span className="font-semibold">{jeu.nom}</span>
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 pt-8 pb-12 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-titre text-3xl font-extrabold tracking-tight sm:text-4xl">Le jeu est terminé</h1>
            <p className="mt-1 text-sourdine">
              {jeu.parties.length} partie{jeu.parties.length > 1 ? "s" : ""} jouée{jeu.parties.length > 1 ? "s" : ""} · {attribues.length} lots, dont{" "}
              {attribues.length - enSalle} gagné{attribues.length - enSalle > 1 ? "s" : ""} par l'ordinateur et {enSalle} en salle
            </p>
          </div>
          <button type="button" className={bouton.primaire} onClick={onExporterSauvegarde}>
            <Icone nom="telecharger" />
            Exporter la sauvegarde (JSON)
          </button>
        </div>

        <section aria-labelledby="titre-participants" className={`${carte} flex flex-col gap-3.5 px-4 py-5 sm:px-6`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="titre-participants" className={titreSection}>
              Participants
            </h2>
            <button type="button" className={bouton.secondaire} onClick={onExporterParticipants}>
              Exporter en CSV
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] border-collapse">
              <thead>
                <tr className="text-left text-[13px] text-sourdine">
                  <th scope="col" className="border-b border-trait px-2 py-2.5 font-semibold">
                    Nom
                  </th>
                  <th scope="col" className="border-b border-trait px-2 py-2.5 font-semibold">
                    Prénom
                  </th>
                  <th scope="col" className="border-b border-trait px-2 py-2.5 text-right font-semibold">
                    Cartons
                  </th>
                  <th scope="col" className="border-b border-trait px-2 py-2.5 font-semibold">
                    Lots gagnés
                  </th>
                </tr>
              </thead>
              <tbody>
                {jeu.participants.map((p) => {
                  const gagnes = lots.get(p.id) ?? [];
                  return (
                    <tr key={p.id} className="align-top">
                      <td className="border-b border-pale px-2 py-2.5 font-semibold">{p.nom}</td>
                      <td className="border-b border-pale px-2 py-2.5">{p.prenom}</td>
                      <td className="border-b border-pale px-2 py-2.5 text-right tabular-nums">{p.cartons}</td>
                      <td className="border-b border-pale px-2 py-2.5">
                        {gagnes.length ? (
                          <ul>
                            {gagnes.map((l) => (
                              <li key={`${l.partie}-${l.lot}`}>{decrireLot(l)}</li>
                            ))}
                          </ul>
                        ) : (
                          <span className="text-sourdine">Aucun</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="titre-journal" className={`${carte} flex flex-col gap-3.5 px-4 py-5 sm:px-6`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="titre-journal" className={titreSection}>
              Historique
            </h2>
            <button type="button" className={bouton.secondaire} onClick={onExporterJournal}>
              Exporter en CSV
            </button>
          </div>
          <div tabIndex={0} aria-label="Historique du jeu" className="max-h-96 overflow-auto rounded-xl border border-pale">
            <table className="w-full min-w-[560px] border-collapse text-[15px]">
              <thead className="sticky top-0 bg-fond">
                <tr className="text-left text-[13px] text-sourdine">
                  <th scope="col" className="w-24 px-3 py-2.5 font-semibold">
                    Heure
                  </th>
                  <th scope="col" className="w-20 px-3 py-2.5 font-semibold">
                    Partie
                  </th>
                  <th scope="col" className="px-3 py-2.5 font-semibold">
                    Événement
                  </th>
                </tr>
              </thead>
              <tbody>
                {journal.map((e, i) => (
                  <tr key={i}>
                    <td className="border-t border-pale px-3 py-2 text-sourdine tabular-nums">{heure(e.date)}</td>
                    <td className="border-t border-pale px-3 py-2 tabular-nums">{e.partie + 1}</td>
                    <td className="border-t border-pale px-3 py-2">{decrireEvenement(e, jeu)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section
          aria-labelledby="titre-suppression"
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#f1b5ae] bg-rouge-pale px-4 py-5 sm:px-6"
        >
          <div className="flex-[1_1_360px]">
            <h2 id="titre-suppression" className="font-titre text-xl font-bold text-rouge-texte">
              Supprimer le jeu
            </h2>
            <p className="mt-1 text-rouge-texte">Efface toutes les données du jeu sur cet appareil. Une sauvegarde est téléchargée avant.</p>
          </div>
          <button type="button" className={bouton.danger} onClick={onSupprimer}>
            Supprimer le jeu…
          </button>
        </section>
      </main>
    </div>
  );
}
