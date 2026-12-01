import { useMemo, useState } from "react";
import { peutTirer } from "../domain/actions";
import { normaliser } from "../domain/brouillon";
import { LIBELLES_TYPE, lignesCompletes, manquants } from "../domain/gains";
import { enteteLot, libelleLot, type EtatPartie } from "../domain/partie";
import type { Jeu } from "../domain/types";
import { Icone } from "../ui/Icone";
import { Logo } from "../ui/Logo";
import { Modale } from "../ui/Modale";
import { bouton, carte, titreSection } from "../ui/styles";
import { CartonMini } from "./CartonMini";
import { RechercheParticipants } from "./RechercheParticipants";
import { useSaisieClavier } from "./useSaisieClavier";

export interface ActionsPartie {
  tirer: (numero: number) => string | undefined;
  annuler: () => void;
  rejeter: () => void;
  valider: (carton: number) => void;
  salle: () => void;
  terminer: () => void;
  exporter: () => void;
  supprimer: () => void;
}

interface Props {
  jeu: Jeu;
  partie: EtatPartie;
  actions: ActionsPartie;
}

const PAR_PAGE = 60;

export function Partie({ jeu, partie, actions }: Props) {
  const [recherche, setRecherche] = useState("");
  const [selection, setSelection] = useState<string[]>([]);
  const [onglet, setOnglet] = useState<"boules" | "cartons">("boules");
  const [menu, setMenu] = useState(false);
  const [modale, setModale] = useState<"salle" | "fin" | null>(null);
  const [choix, setChoix] = useState<number | null>(null);
  const [visibles, setVisibles] = useState(PAR_PAGE);

  const { config } = partie;
  const derniere = partie.boules.at(-1);
  const ouvert = peutTirer(partie);
  const suivante = jeu.parties[partie.index + 1];
  const clavier = useSaisieClavier(ouvert && modale === null && !menu, actions.tirer);

  const titulaires = useMemo(() => {
    const parId = new Map(jeu.participants.map((p) => [p.id, `${p.prenom} ${p.nom}`]));
    return new Map(jeu.cartons.map((c) => [c.numero, parId.get(c.participantId) ?? ""]));
  }, [jeu]);

  const participantsRecherche = useMemo(
    () =>
      jeu.participants
        .map((p) => ({
          id: p.id,
          nom: `${p.prenom} ${p.nom}`,
          cles: [normaliser(`${p.prenom} ${p.nom}`), normaliser(`${p.nom} ${p.prenom}`)],
          cartons: jeu.cartons.filter((c) => c.participantId === p.id).map((c) => c.numero),
        }))
        .sort((a, b) => a.nom.localeCompare(b.nom, "fr")),
    [jeu],
  );

  const cartonsTries = useMemo(
    () =>
      jeu.cartons
        .map((c) => ({ carton: c, manquants: manquants(c.grille, partie.tirees, config.type), horsJeu: partie.horsJeu.get(c.numero) }))
        .sort((a, b) => Number(!!a.horsJeu) - Number(!!b.horsJeu) || a.manquants - b.manquants || a.carton.numero - b.carton.numero),
    [jeu, partie, config.type],
  );

  const enJeu = cartonsTries.filter((c) => !c.horsJeu).length;
  const proches = cartonsTries.filter((c) => !c.horsJeu && c.manquants === 1).length;
  const terme = normaliser(recherche);
  const filtres =
    terme || selection.length
      ? cartonsTries.filter(
          (c) =>
            selection.includes(c.carton.participantId) ||
            (terme && (String(c.carton.numero) === terme || normaliser(titulaires.get(c.carton.numero)!).includes(terme))),
        )
      : cartonsTries;

  const gagnant = choix !== null && partie.enAttente.includes(choix) ? choix : partie.enAttente[0];
  const nomType = LIBELLES_TYPE[config.type].toLowerCase();

  const annonce = partie.enAttente.length
    ? `Gain détecté : ${partie.enAttente.length > 1 ? `${partie.enAttente.length} cartons` : `carton ${partie.enAttente[0]}`}`
    : derniere
      ? `Boule ${derniere}`
      : "";

  const libelleAnnuler = !partie.annulable
    ? partie.boules.length
      ? "Annulation bloquée par le dernier gain"
      : "Rien à annuler"
    : partie.annulable.type === "boule"
      ? `Annuler la boule ${partie.annulable.numero}`
      : `Annuler le lot ${partie.annulable.lot + 1} gagné en salle`;

  const boutonEntete = (actif: boolean, principal: boolean) =>
    `min-h-12 rounded-xl px-4 font-semibold ${
      !actif ? "bg-nuit-clair text-nuit-texte" : principal ? "bg-or font-bold text-nuit" : "border border-fond text-fond hover:bg-nuit-clair"
    }`;

  return (
    <div className="min-h-screen">
      <p aria-live="polite" className="sr-only">
        {annonce}
      </p>
      <header className="bg-nuit text-fond">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 border-b border-nuit-clair px-4 py-2.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Logo taille={32} />
            <span className="truncate font-semibold">{jeu.nom}</span>
          </div>
          <div
            className="relative"
            onKeyDown={(e) => {
              if (e.key === "Escape") setMenu(false);
            }}
          >
            <button
              type="button"
              aria-expanded={menu}
              aria-controls="menu-jeu"
              onClick={() => setMenu(!menu)}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-nuit-clair px-3.5 font-medium hover:bg-nuit-clair"
            >
              <Icone nom="menu" />
              Menu
            </button>
            {menu && (
              <ul id="menu-jeu" className="absolute top-13 right-0 z-10 min-w-64 rounded-xl bg-white p-1.5 text-nuit shadow-xl">
                <li>
                  <button
                    type="button"
                    className="flex min-h-11 w-full items-center gap-2.5 rounded-lg px-3 text-left hover:bg-pale"
                    onClick={() => {
                      setMenu(false);
                      actions.exporter();
                    }}
                  >
                    <Icone nom="telecharger" />
                    Exporter la sauvegarde
                  </button>
                </li>
                <li className="mt-1 border-t border-pale pt-1">
                  <button
                    type="button"
                    className="flex min-h-11 w-full items-center gap-2.5 rounded-lg px-3 text-left font-semibold text-rouge hover:bg-rouge-pale"
                    onClick={() => {
                      setMenu(false);
                      actions.supprimer();
                    }}
                  >
                    <Icone nom="corbeille" />
                    Supprimer le jeu…
                  </button>
                </li>
              </ul>
            )}
          </div>
        </div>
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center gap-x-7 gap-y-3 px-4 py-3.5 sm:px-6">
          <div className="flex flex-col gap-0.5">
            <h1 className="font-titre text-2xl leading-tight font-extrabold sm:text-3xl">
              Partie {partie.index + 1}/{jeu.parties.length} · {LIBELLES_TYPE[config.type]}
            </h1>
            <span className="text-nuit-texte">{partie.tousLotsAttribues ? "Tous les lots sont attribués" : enteteLot(config, partie.lotCourant)}</span>
          </div>
          <div className="flex-1" />
          <div className="grid w-full grid-cols-2 gap-2.5 sm:flex sm:w-auto">
            <button type="button" disabled={!ouvert} className={boutonEntete(ouvert, false)} onClick={() => setModale("salle")}>
              Lot gagné en salle
            </button>
            <button
              type="button"
              disabled={!partie.tousLotsAttribues}
              className={boutonEntete(partie.tousLotsAttribues, true)}
              onClick={() => setModale("fin")}
            >
              Partie terminée
            </button>
          </div>
        </div>
      </header>

      <div role="tablist" aria-label="Affichage" className="sticky top-0 z-[5] grid grid-cols-2 border-b border-trait bg-white lg:hidden">
        {(["boules", "cartons"] as const).map((o) => (
          <button
            key={o}
            type="button"
            role="tab"
            id={`onglet-${o}`}
            aria-controls={`panneau-${o}`}
            aria-selected={onglet === o}
            onClick={() => setOnglet(o)}
            className={`flex min-h-12 items-center justify-center gap-2 border-b-[3px] font-semibold ${onglet === o ? "border-bleu font-bold text-nuit" : "border-transparent text-sourdine"}`}
          >
            {o === "boules" ? "Boules" : "Cartons"}
            {o === "cartons" && proches > 0 && (
              <span className="inline-flex h-5.5 min-w-5.5 items-center justify-center rounded-full bg-or px-1.5 text-[13px] font-extrabold text-nuit">
                {proches}
                <span className="sr-only"> à une boule du gain</span>
              </span>
            )}
          </button>
        ))}
      </div>

      <main className="mx-auto flex max-w-[1360px] flex-wrap items-start gap-6 px-4 py-6 sm:px-6 lg:flex-nowrap lg:items-stretch">
        <section
          id="panneau-boules"
          role="tabpanel"
          aria-labelledby="onglet-boules"
          className={`min-w-0 flex-[2_1_620px] flex-col gap-5 ${onglet === "boules" ? "flex" : "hidden lg:flex"}`}
        >
          <div className={`${carte} flex flex-col gap-4 px-4 py-5 sm:px-6`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className={titreSection}>Boule tirée</h2>
              <p aria-live="polite" className="min-h-6 text-sm">
                {clavier.saisie ? (
                  <span className="rounded-lg bg-or-pale px-2.5 py-1 font-semibold">
                    Saisie : <span className="font-titre text-base font-bold tabular-nums">{clavier.saisie}_</span>
                    <span className="text-sourdine"> · Entrée pour valider</span>
                  </span>
                ) : (
                  clavier.erreur && <span className="font-semibold text-rouge">{clavier.erreur}</span>
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-sourdine">
                Cliquez sur la boule tirée<span className="hidden lg:inline"> ou tapez son numéro au clavier</span> :
              </p>
              <div className="flex gap-4 text-sm text-sourdine">
                <span className="inline-flex items-center gap-1.5">
                  <span aria-hidden="true" className="size-3.5 rounded bg-bleu" />
                  Sortie
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span aria-hidden="true" className="size-3.5 rounded bg-or" />
                  Dernière
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span aria-hidden="true" className="size-3.5 rounded border border-trait-fort" />À sortir
                </span>
              </div>
            </div>
            <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-10">
              {Array.from({ length: 90 }, (_, i) => i + 1).map((n) => {
                const sortie = partie.tirees.has(n);
                const est = n === derniere;
                return (
                  <button
                    key={n}
                    type="button"
                    disabled={sortie || !ouvert}
                    aria-label={`Boule ${n}${est ? ", dernière sortie" : sortie ? ", sortie" : ""}`}
                    onClick={() => clavier.jouer(n)}
                    className={`h-12 rounded-xl font-titre text-xl tabular-nums ${
                      est
                        ? "bg-or font-extrabold text-nuit shadow-[inset_0_0_0_3px_var(--color-nuit)]"
                        : sortie
                          ? "bg-bleu font-bold text-white"
                          : "border border-trait-fort bg-white font-medium hover:border-nuit disabled:hover:border-trait-fort"
                    }`}
                  >
                    {n}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={`${carte} flex flex-col gap-3.5 px-4 py-4.5 sm:px-6`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[15px] font-semibold text-sourdine">Boules de la partie ({partie.boules.length})</h2>
              <button type="button" className={bouton.secondaire} disabled={!partie.annulable || partie.enAttente.length > 0} onClick={actions.annuler}>
                <Icone nom="annuler" />
                {libelleAnnuler}
              </button>
            </div>
            {partie.boules.length > 0 && (
              <ol className="flex flex-wrap gap-1.5">
                {partie.boules.map((n, i) => (
                  <li
                    key={n}
                    className={`flex h-10 min-w-10 items-center justify-center rounded-full px-1.5 font-bold tabular-nums ${
                      i === partie.boules.length - 1 ? "bg-or text-nuit" : i < partie.boulesVerrouillees ? "bg-pale text-sourdine" : "bg-bleu-pale text-bleu-texte"
                    }`}
                  >
                    {n}
                  </li>
                ))}
              </ol>
            )}
          </div>
        </section>

        <section
          id="panneau-cartons"
          role="tabpanel"
          aria-labelledby="onglet-cartons"
          className={`${carte} min-w-0 flex-[1_1_340px] flex-col gap-3.5 p-4 sm:p-5 ${onglet === "cartons" ? "flex" : "hidden lg:flex"}`}
        >
          <div className="flex items-baseline justify-between gap-3">
            <h2 className={titreSection}>Cartons</h2>
            <span className="text-sm text-sourdine">
              {enJeu} en jeu sur {jeu.cartons.length}
            </span>
          </div>
          <RechercheParticipants
            participants={participantsRecherche}
            selection={selection}
            texte={recherche}
            onSelection={(ids) => {
              setSelection(ids);
              setVisibles(PAR_PAGE);
            }}
            onTexte={(texte) => {
              setRecherche(texte);
              setVisibles(PAR_PAGE);
            }}
          />
          {enJeu === 0 && !partie.tousLotsAttribues && (
            <div role="status" className="rounded-xl bg-alerte-pale px-4 py-3.5 leading-snug text-alerte-texte">
              <strong>Plus aucun carton en jeu.</strong> Les lots restants se jouent en salle : utilisez « Lot gagné en salle ».
            </div>
          )}
          {(terme || selection.length > 0) && filtres.length === 0 && <p className="text-sourdine">Aucun carton ne correspond à la recherche.</p>}
          <div className="lg:relative lg:min-h-80 lg:flex-1">
            <div
              tabIndex={0}
              aria-label="Liste des cartons"
              className="flex flex-col gap-2.5 lg:absolute lg:inset-0 lg:-mx-1 lg:overflow-y-auto lg:px-1 lg:pb-1"
            >
              <ul className="flex flex-col gap-2.5">
                {filtres.slice(0, visibles).map(({ carton, manquants: m, horsJeu }) => (
                  <CartonMini
                    key={carton.numero}
                    numero={carton.numero}
                    titulaire={titulaires.get(carton.numero)!}
                    grille={carton.grille}
                    tirees={partie.tirees}
                    derniere={derniere}
                    manquants={m}
                    horsJeu={horsJeu}
                  />
                ))}
              </ul>
              {filtres.length > visibles && (
                <button type="button" className={bouton.secondaire} onClick={() => setVisibles(visibles + PAR_PAGE)}>
                  Afficher {Math.min(PAR_PAGE, filtres.length - visibles)} cartons de plus ({filtres.length - visibles} restants)
                </button>
              )}
            </div>
          </div>
        </section>
      </main>

      <Modale
        ouverte={partie.enAttente.length > 0}
        largeur="large"
        surTitre={`Partie ${partie.index + 1} · ${enteteLot(config, partie.lotCourant)} · boule ${derniere}`}
        titre={partie.enAttente.length > 1 ? `${partie.enAttente.length} cartons ont ${nomType === "quine" ? "une quine" : nomType === "double quine" ? "une double quine" : "un carton plein"}` : `${LIBELLES_TYPE[config.type]} !`}
        actions={
          <>
            <button type="button" className={bouton.secondaire} onClick={actions.annuler}>
              Erreur de saisie
            </button>
            <button type="button" className={bouton.dangerContour} onClick={actions.rejeter}>
              Rejeter
            </button>
            <button
              type="button"
              className={bouton.succes}
              onClick={() => {
                actions.valider(gagnant);
                setChoix(null);
              }}
            >
              Valider
            </button>
          </>
        }
      >
        {partie.enAttente.length > 1 && (
          <p className="leading-relaxed text-sourdine">Tirez au sort entre bénévoles et choisissez le gagnant. Les autres cartons sortent de la partie.</p>
        )}
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 font-semibold">Carton qui remporte le lot</legend>
          {partie.enAttente.map((numero) => {
            const carton = jeu.cartons.find((c) => c.numero === numero)!;
            const lignes = lignesCompletes(carton.grille, partie.tirees);
            const coche = gagnant === numero;
            return (
              <label
                key={numero}
                className={`flex cursor-pointer items-center gap-3.5 rounded-xl px-4 py-3 ${coche ? "border-2 border-bleu bg-[#f0f4ff]" : "border border-trait-fort"}`}
              >
                <input
                  type="radio"
                  name="gagnant"
                  checked={coche}
                  onChange={() => setChoix(numero)}
                  className="size-5 shrink-0 accent-bleu"
                />
                <span className="flex flex-col gap-0.5">
                  <span>
                    <span className="font-bold">Carton n° {numero}</span> <span className="text-sourdine">· {titulaires.get(numero)}</span>
                  </span>
                  <span className="text-sm text-sourdine">
                    {config.type === "carton-plein"
                      ? "Carton plein"
                      : lignes.map((l) => `Ligne ${l + 1} : ${carton.grille[l].filter((n) => n !== null).join(" · ")}`).join(" — ")}
                  </span>
                </span>
              </label>
            );
          })}
        </fieldset>
      </Modale>

      <Modale
        ouverte={modale === "salle"}
        titre="Lot gagné en salle ?"
        onFermer={() => setModale(null)}
        actions={
          <>
            <button type="button" className={bouton.secondaire} onClick={() => setModale(null)}>
              Annuler
            </button>
            <button
              type="button"
              className={bouton.primaire}
              onClick={() => {
                setModale(null);
                actions.salle();
              }}
            >
              Oui, gagné en salle
            </button>
          </>
        }
      >
        <p className="leading-relaxed text-sourdine">
          Le lot {partie.lotCourant + 1}/{config.lots.length} ({libelleLot(config, partie.lotCourant)}) sera noté comme gagné en salle.{" "}
          {partie.lotCourant + 1 < config.lots.length
            ? `On jouera ensuite pour le ${enteteLot(config, partie.lotCourant + 1).replace("Lot", "lot")}.`
            : "C'est le dernier lot de la partie."}{" "}
          Vous pourrez l'annuler avec le bouton d'annulation.
        </p>
      </Modale>

      <Modale
        ouverte={modale === "fin"}
        titre={`Terminer la partie ${partie.index + 1} ?`}
        onFermer={() => setModale(null)}
        actions={
          <>
            <button type="button" className={bouton.secondaire} onClick={() => setModale(null)}>
              Annuler
            </button>
            <button
              type="button"
              className={bouton.primaire}
              onClick={() => {
                setModale(null);
                setRecherche("");
                setVisibles(PAR_PAGE);
                actions.terminer();
              }}
            >
              {suivante ? `Passer à la partie ${partie.index + 2}` : "Terminer le jeu"}
            </button>
          </>
        }
      >
        <p className="leading-relaxed text-sourdine">Tous les lots sont attribués. Une fois la partie terminée, plus aucune boule ne pourra être annulée.</p>
        <p className="rounded-xl bg-pale px-4 py-3">
          <span className="text-sourdine">Ensuite : </span>
          <strong>
            {suivante
              ? `Partie ${partie.index + 2}/${jeu.parties.length} · ${LIBELLES_TYPE[suivante.type]} · ${suivante.lots.length} lot${suivante.lots.length > 1 ? "s" : ""}`
              : "fin du jeu et exports"}
          </strong>
        </p>
      </Modale>
    </div>
  );
}
