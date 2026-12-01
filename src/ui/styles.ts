const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 font-semibold transition-colors disabled:cursor-default";

export const bouton = {
  primaire: `${base} bg-nuit text-white hover:bg-nuit-clair disabled:bg-pale disabled:text-sourdine`,
  secondaire: `${base} border border-trait-fort bg-white text-nuit hover:bg-fond disabled:border-pale disabled:bg-fond disabled:text-sourdine`,
  danger: `${base} bg-rouge text-white hover:bg-rouge-texte disabled:bg-pale disabled:text-sourdine`,
  dangerContour: `${base} border border-rouge bg-white text-rouge hover:bg-rouge-pale disabled:border-pale disabled:bg-fond disabled:text-sourdine`,
  succes: `${base} bg-vert text-white hover:brightness-90`,
  ajout: `${base} self-start border border-dashed border-[#7c86a2] bg-white text-nuit hover:bg-fond`,
  icone: "inline-flex size-11 shrink-0 items-center justify-center rounded-xl text-sourdine hover:bg-pale disabled:opacity-40",
};

export const champ =
  "min-h-11 w-full rounded-xl border border-trait-fort bg-white px-3 text-nuit aria-invalid:border-2 aria-invalid:border-rouge";

export const carte = "rounded-2xl border border-trait bg-white";

export const titreSection = "font-titre text-xl font-bold";
