# المدوّنة — application Android hybride (Vite + React + Capacitor 7)

Package `com.modawanamaroc.app`, minSdk 23, targetSdk 36.

## Commandes
| Commande | Rôle |
|---|---|
| `npm ci` | installer |
| `npm run dev` | navigateur (proxy vers modawana.app, SQLite simulé par sql.js, non persistant) |
| `npm run seed` | régénérer `seed.db` (codes et liste des articles, sans texte) |
| `npm test` | tests de la synchro signée |
| `npm run build` puis `npx cap sync android` | préparer Android |
| `cd android && ./gradlew assembleRelease bundleRelease` | APK et AAB |
| `node scripts/build-assets.mjs` | icônes, écrans de lancement, visuels store |
| `node scripts/screenshots.mjs` | captures (avec `npm run preview` lancé) |

## Signature
Sans variable `KEYSTORE_FILE`, APK et AAB sont signés avec la **clé de test** : installables, mais **refusés par Google Play**.
Pour publier : variables `KEYSTORE_FILE`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD` (ou les secrets GitHub du workflow `android.yml`, avec `ANDROID_KEYSTORE_BASE64`).

## Synchro signée
`.github/workflows/sync.yml` publie chaque jour sur GitHub Pages `manifest.json`, sa signature Ed25519 et les paquets.
Clé privée : `C:\Users\pc\modawana-keys\sync-signing.pem` (hors dépôt, à sauvegarder) → secret GitHub `SYNC_SIGNING_KEY`.
Tant que rien n'est publié, l'application garde ses données locales. Jurisprudence : les décisions supprimées en base restent dans le cache.

## Écarts avec le prompt
- Texte des articles lu sur Supabase (clé anon publique) : l'API v1 ne filtre pas par code.
- Ni connexion ni notifications. Recherche, contact, demande de texte, signalement et commentaires (anonymes, modérés) se font dans l’application.
- Accueil et « À propos » sont des versions réduites de ceux du site.

## À faire avant la publication
1. Créer le dépôt GitHub `almudawwana-hybrid`, pousser, activer Pages (source : GitHub Actions), ajouter les secrets.
2. Signer avec la clé d'upload (`modawana-upload.jks`, SHA-256 commençant par `14:2A:08:94`).
3. Politique de confidentialité : https://modawana.app/privacy parle d'AdMob et d'une synchro hebdomadaire, ce qui ne correspond pas à cette application. Mettre la page à jour avec `src/pages/Privacy.tsx`.
4. Tester sur un vrai téléphone : premier lancement en mode avion, lecture d'un code ouvert, bouton retour.
5. Vérifier `versionCode` (10 par défaut) par rapport à la dernière version envoyée sur Play.
