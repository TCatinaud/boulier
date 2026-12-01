import { memo } from "react";
import type { Demarque } from "../domain/partie";
import type { Grille } from "../domain/types";

const RAISONS: Record<Demarque["raison"], string> = {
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
  demarque: Demarque | undefined;
}

export const CartonMini = memo(function CartonMini({ numero, titulaire, grille, tirees, derniere, manquants, demarque }: Props) {
  const proche = manquants === 1;
  const cadre = proche ? "border-2 border-or bg-or-pale" : "border border-trait bg-white";
  const pastille = proche ? "bg-or text-nuit" : "bg-pale text-nuit";

  return (
    <li className={`rounded-xl px-3 py-2.5 ${cadre}`}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-sm">
          <span className="font-semibold">
            N° {numero} · {titulaire}
          </span>
          {demarque && (
            <span className="text-sourdine">
              {" "}
              · démarqué, lot {demarque.lot + 1} {RAISONS[demarque.raison]}
            </span>
          )}
        </span>
        <span className={`rounded-full px-2.5 py-0.5 text-[13px] font-semibold whitespace-nowrap ${pastille}`}>
          {manquants === 0 ? "complet" : `il manque ${manquants}`}
        </span>
      </div>
      <table className="w-full table-fixed border-separate border-spacing-0.5">
        <caption className="sr-only">Carton {numero}</caption>
        <tbody>
          {grille.map((ligne, i) => (
            <tr key={i}>
              {ligne.map((n, j) => {
                let classe = "h-6.5 rounded text-center text-[13px] tabular-nums ";
                if (n === null) classe += "bg-pale";
                else if (n === derniere && tirees.has(n)) classe += "bg-or font-extrabold text-nuit";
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
