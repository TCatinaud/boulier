import { useEffect, useId, useRef, type ReactNode } from "react";

interface Props {
  ouverte: boolean;
  titre: ReactNode;
  surTitre?: ReactNode;
  onFermer?: () => void;
  alerte?: boolean;
  largeur?: "normale" | "large";
  children?: ReactNode;
  actions: ReactNode;
}

export function Modale({ ouverte, titre, surTitre, onFermer, alerte, largeur = "normale", children, actions }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const idTitre = useId();

  useEffect(() => {
    const dialogue = ref.current;
    if (!dialogue) return;
    if (ouverte && !dialogue.open) dialogue.showModal();
    if (!ouverte && dialogue.open) dialogue.close();
  }, [ouverte]);

  return (
    <dialog
      ref={ref}
      role={alerte ? "alertdialog" : undefined}
      aria-labelledby={idTitre}
      onCancel={(e) => {
        e.preventDefault();
        onFermer?.();
      }}
      onClose={(e) => {
        if (!ouverte) return;
        if (onFermer) onFermer();
        else e.currentTarget.showModal();
      }}
      className={`m-auto w-[calc(100%-2rem)] rounded-2xl bg-white p-0 text-nuit shadow-2xl ${largeur === "large" ? "max-w-xl" : "max-w-md"}`}
    >
      {ouverte && (
        <div className="flex flex-col gap-4 p-6 sm:p-7">
          <div className="flex flex-col gap-1">
            {surTitre && <p className="font-semibold text-sourdine">{surTitre}</p>}
            <h2 id={idTitre} className="font-titre text-2xl font-extrabold">
              {titre}
            </h2>
          </div>
          {children}
          <div className="flex flex-wrap justify-end gap-2.5">{actions}</div>
        </div>
      )}
    </dialog>
  );
}
