import { describe, expect, it } from "vitest";
import { creerJeu } from "./actions";
import { brouillonVide, homonymes, erreursParticipants, MAX_CARTONS, redimensionnerLots } from "./brouillon";
import { SauvegardeInvalide, donneesVides, ecrireSauvegarde, lireSauvegarde } from "./sauvegarde";
import { csvParticipants, slug, nomFichier } from "./exports";

describe("sauvegarde", () => {
  it("relit une sauvegarde exportée", () => {
    const donnees = { ...donneesVides(), brouillon: brouillonVide() };
    const relue = lireSauvegarde(ecrireSauvegarde(donnees, new Date("2026-12-12T20:40:00Z")));
    expect(relue.donnees).toEqual(donnees);
    expect(relue.exporteLe).toBe("2026-12-12T20:40:00.000Z");
  });

  it("refuse un fichier qui n'est pas une sauvegarde", () => {
    expect(() => lireSauvegarde("PK\u0003\u0004")).toThrow(SauvegardeInvalide);
    expect(() => lireSauvegarde('{"foo":1}')).toThrow(SauvegardeInvalide);
    expect(() => lireSauvegarde('{"application":"le-boulier","version":99,"brouillon":{}}')).toThrow(/plus récente/);
    expect(() => lireSauvegarde('{"application":"le-boulier","version":1}')).toThrow(/vide/);
  });
});

describe("brouillon", () => {
  it("signale les champs obligatoires", () => {
    const b = brouillonVide();
    b.participants[0].cartons = 0;
    expect(erreursParticipants(b).get(b.participants[0].id)).toEqual({
      nom: "Le nom est obligatoire.",
      prenom: "Le prénom est obligatoire.",
      cartons: "Au moins 1 carton.",
    });
  });

  it("plafonne le nombre de cartons", () => {
    const b = brouillonVide();
    b.participants[0] = { id: "1", nom: "Vidal", prenom: "Paul", cartons: MAX_CARTONS + 1 };
    expect(erreursParticipants(b).get("1")).toEqual({ cartons: `${MAX_CARTONS} cartons au plus.` });
  });

  it("ne crée pas de jeu avec un brouillon invalide", () => {
    const donnees = { ...donneesVides(), brouillon: { ...brouillonVide(), etape: 2 as const } };
    expect(creerJeu(donnees)).toBe(donnees);
  });

  it("repère les homonymes sans tenir compte de la casse ni des accents", () => {
    const b = brouillonVide();
    b.participants = [
      { id: "1", nom: "Vidal", prenom: "Paul", cartons: 1 },
      { id: "2", nom: "Fabre", prenom: "Lucie", cartons: 1 },
      { id: "3", nom: "VIDAL", prenom: "paul ", cartons: 1 },
    ];
    expect([...homonymes(b)]).toEqual([["3", [1, 3]]]);
  });

  it("ajuste le nombre de lots en gardant les libellés", () => {
    expect(redimensionnerLots(["a", "b"], 4)).toEqual(["a", "b", "", ""]);
    expect(redimensionnerLots(["a", "b"], 1)).toEqual(["a"]);
    expect(redimensionnerLots(["a"], 0)).toEqual(["a"]);
  });
});

describe("noms de fichiers", () => {
  it("reprend le nom du jeu", () => {
    expect(slug("Loto de Noël du comité des fêtes !")).toBe("loto-de-noel-du-comite-des-fetes");
    expect(nomFichier({ nom: "Loto d'été" } as never, "journal", "csv", new Date("2026-07-14T10:00:00Z"))).toBe(
      "loto-d-ete_2026-07-14_journal.csv",
    );
  });

  it("prend la date locale", () => {
    expect(nomFichier(null, "", "json", new Date(2026, 2, 15, 0, 30))).toBe("brouillon_2026-03-15.json");
  });
});

describe("exports CSV", () => {
  it("neutralise les formules de tableur", () => {
    const jeu = {
      nom: "Loto",
      creeLe: "",
      participants: [{ id: "1", nom: "=HYPERLINK(1)", prenom: "-Paul", cartons: 1 }],
      parties: [],
      cartons: [],
    };
    expect(csvParticipants(jeu, [])).toContain("'=HYPERLINK(1);'-Paul;1;");
  });
});
