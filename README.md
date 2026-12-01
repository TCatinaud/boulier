# Le Boulier

Application de loto (quine) pour jouer les cartons des participants absents sur un ordinateur ou un téléphone. Le bénévole saisit les participants, génère les cartons, puis tire les boules partie après partie ; l'app détecte les gagnants.

- En ligne : https://tcatinaud.github.io/boulier/
- Version hors ligne (zip) : [Releases](https://github.com/TCatinaud/boulier/releases)
- Guide pour les utilisateurs : [INSTALLATION.md](INSTALLATION.md)

## Stack

- Vite 8, React 19, TypeScript, Tailwind CSS v4
- `vite-plugin-singlefile` : le build produit un seul `index.html` autonome (JS et CSS intégrés), qui s'ouvre aussi par double-clic (`file://`)
- Aucune donnée sur un serveur : tout l'état est dans le `localStorage` du navigateur, sous une seule clé (`le-boulier`)
- Service worker et manifeste PWA pour la version en ligne (installation sur téléphone, usage sans réseau) ; ils ne sont pas chargés en `file://`
- Vitest pour la logique métier

## Prérequis

- Node 24
- pnpm 12 (`corepack enable` suffit)

## Lancer le projet

```bash
pnpm install
pnpm dev
```

L'app est servie sur http://localhost:5173. Le service worker n'est pas actif en développement.

## Vérifier

```bash
pnpm lint
pnpm test        # en mode watch ; pnpm vitest run pour un seul passage
```

## Construire

```bash
pnpm build
```

Le résultat est dans `dist/` : `index.html` et les fichiers de `public/` (icônes, manifeste, service worker). Pour tester :

- en `file://` : `open dist/index.html` ;
- comme en ligne, avec le service worker : `pnpm preview`, puis http://localhost:4173.

## Organisation du code

```
src/
  domain/     logique métier, sans React : cartons, parties, gains, sauvegarde, exports CSV
  ecrans/     écrans de l'app : création du jeu, partie en cours, fin du jeu
  ui/         composants partagés : modale, icônes, styles
  stockage.ts lecture et écriture du localStorage, téléchargement des fichiers
public/       icônes, manifeste et service worker, copiés tels quels dans dist/
```

L'état du jeu est reconstruit à partir de la configuration, des cartons et d'un journal d'événements : annuler une action revient à retirer le dernier événement. Le schéma de sauvegarde est versionné et migré à l'import.

## Publier

Le workflow `.github/workflows/publication.yml` lance le lint, les tests et le build à chaque push et à chaque pull request.

- **Site** : chaque push sur `main` met à jour GitHub Pages.
- **Zip** : chaque tag `v*` crée une release avec `le-boulier-vX.Y.Z.zip`.

```bash
git checkout main && git pull
git tag -a v0.2.0 -m "Le Boulier 0.2.0"
git push origin v0.2.0
```

Pensez à mettre à jour `version` dans `package.json` avant de créer le tag.
