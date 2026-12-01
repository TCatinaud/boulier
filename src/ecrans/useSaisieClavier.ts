import { useEffect, useRef, useState } from "react";

function dansUnChamp(cible: EventTarget | null) {
  return cible instanceof HTMLElement && (cible.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(cible.tagName));
}

export function useSaisieClavier(actif: boolean, jouer: (numero: number) => string | undefined) {
  const [saisie, setSaisie] = useState("");
  const [erreur, setErreur] = useState("");
  const jouerRef = useRef(jouer);

  useEffect(() => {
    jouerRef.current = jouer;
  });

  useEffect(() => {
    if (!actif) return;
    const auClavier = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || dansUnChamp(e.target) || document.querySelector("dialog[open]")) return;
      if (/^\d$/.test(e.key)) {
        e.preventDefault();
        if (saisie.length < 2) setSaisie(saisie + e.key);
        setErreur("");
      } else if (saisie && e.key === "Enter") {
        e.preventDefault();
        setSaisie("");
        setErreur(jouerRef.current(Number(saisie)) ?? "");
      } else if (saisie && e.key === "Backspace") {
        e.preventDefault();
        setSaisie(saisie.slice(0, -1));
      } else if (saisie && e.key === "Escape") {
        e.preventDefault();
        setSaisie("");
      }
    };
    document.addEventListener("keydown", auClavier);
    return () => document.removeEventListener("keydown", auClavier);
  }, [actif, saisie]);

  const jouerALaSouris = (numero: number) => {
    setSaisie("");
    setErreur(jouer(numero) ?? "");
  };

  return { saisie: actif ? saisie : "", erreur, jouer: jouerALaSouris };
}
