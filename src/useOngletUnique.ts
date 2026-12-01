import { useCallback, useEffect, useRef, useState } from "react";
import { nouvelId } from "./domain/brouillon";

const APPEL = "le-boulier:appel";
const REPONSE = "le-boulier:reponse";
const PRISE = "le-boulier:prise";

const idOnglet = nouvelId();

function signaler(cle: string, contenu: Record<string, string>) {
  try {
    localStorage.setItem(cle, JSON.stringify({ ...contenu, id: idOnglet, t: Date.now().toString() }));
  } catch {
    // Le stockage indisponible est signalé par l'alerte d'enregistrement.
  }
}

function lire(valeur: string | null): Record<string, string> | null {
  try {
    return valeur ? JSON.parse(valeur) : null;
  } catch {
    return null;
  }
}

export function useOngletUnique(onReprise: () => void) {
  const [bloque, setBloque] = useState(false);
  const bloqueRef = useRef(false);

  useEffect(() => {
    bloqueRef.current = bloque;
  }, [bloque]);

  useEffect(() => {
    const ecouter = (e: StorageEvent) => {
      const message = lire(e.newValue);
      if (!message || message.id === idOnglet) return;
      if (e.key === APPEL && !bloqueRef.current) signaler(REPONSE, { pour: message.id });
      if (e.key === REPONSE && message.pour === idOnglet) setBloque(true);
      if (e.key === PRISE) setBloque(true);
    };
    window.addEventListener("storage", ecouter);
    signaler(APPEL, {});
    return () => window.removeEventListener("storage", ecouter);
  }, []);

  const reprendre = useCallback(() => {
    signaler(PRISE, {});
    setBloque(false);
    onReprise();
  }, [onReprise]);

  return { bloque, reprendre };
}
