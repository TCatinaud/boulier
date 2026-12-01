import { memo } from "react";
import type { HorsJeu } from "../domain/partie";
import type { Grille } from "../domain/types";

const RAISONS: Record<HorsJeu["raison"], string> = {
  gagne: "gagné",
  "non-retenu": "non retenu",
  rejete: "rejeté",
};

interface Props {
  numero: number;
  titulaire: string;
  grille: Grille;
  tirees: ReadonlySet<number>;
  derniere: number | undefined;
  manquants: number;
  horsJeu: HorsJeu | undefined;
}

export const CartonMini = memo(function CartonMini({ numero, titulaire, grille, tirees, derniere, manquants, horsJeu }: Props) {
  const proche = !horsJeu && manquants === 1;
  const cadre = horsJeu ? "border border-dashed border-trait-fort bg-fond text-sourdine" : proche ? "border-2 border-or bg-or-pale" : "border border-trait bg-white";
  const pastille = horsJeu ? "bg-pale text-sourdine" : proche ? "bg-or text-nuit" : "bg-pale text-nuit";

  return (
    <li className={`rounded-xl px-3 py-2.5 ${cadre}`}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-sm font-semibold">
          N° {numero} · {titulaire}
        </span>
        <span className={`rounded-full px-2.5 py-0.5 text-[13px] font-semibold whitespace-nowrap ${pastille}`}>
          {horsJeu ? `Hors jeu · lot ${horsJeu.lot + 1} ${RAISONS[horsJeu.raison]}` : manquants === 0 ? "complet" : `il manque ${manquants}`}
        </span>
      </div>
      <table className="w-full table-fixed border-separate border-spacing-0.5">
        <caption className="sr-only">Carton {numero}</caption>
        <tbody>
          {grille.map((ligne, i) => (
            <tr key={i}>
              {ligne.map((n, j) => {
                let classe = "h-6.5 rounded text-center text-[13px] tabular-nums ";
                if (n === null) classe += horsJeu ? "bg-fond" : "bg-pale";
                else if (horsJeu) classe += tirees.has(n) ? "bg-trait-fort font-semibold text-nuit" : "bg-white text-sourdine";
                else if (n === derniere) classe += "bg-or font-extrabold text-nuit";
                else if (tirees.has(n)) classe += "bg-bleu font-bold text-white";
                else classe += "bg-white text-nuit shadow-[inset_0_0_0_1px_var(--color-trait)]";
                return (
                  <td key={j} className={classe}>
                    {n ?? ""}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </li>
  );
});
