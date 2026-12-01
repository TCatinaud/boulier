const chemins = {
  plus: "M12 5v14M5 12h14",
  corbeille: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
  telecharger: "M12 3v12M7 10l5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4",
  importer: "M12 15V3M7 8l5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4",
  menu: "M4 7h16M4 12h16M4 17h16",
  annuler: "M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3",
  suivant: "M5 12h14M13 6l6 6-6 6",
  precedent: "M19 12H5M11 6l-6 6 6 6",
  coche: "M5 12l5 5 9-10",
  croix: "M6 6l12 12M18 6L6 18",
  attention: "M12 3l10 18H2zM12 10v5M12 18v.5",
  erreur: "M12 7v6M12 16.5v.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0",
};

export type NomIcone = keyof typeof chemins;

export function Icone({ nom, taille = 18 }: { nom: NomIcone; taille?: number }) {
  return (
    <svg
      width={taille}
      height={taille}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d={chemins[nom]} />
    </svg>
  );
}
