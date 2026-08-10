# Aurevia Invoice

Aurevia Invoice est un MVP SaaS international de facturation, conçu en React et TypeScript avec une identité visuelle bleu nuit, blanc et or. Le projet est entièrement modifiable et peut être connecté à Firebase pour l’authentification Google et la synchronisation cloud.

## Fonctions livrées

- tableau de bord financier premium et responsive ;
- factures, clients, catalogue, analyses, modèles et paramètres ;
- studio de création avec aperçu A4 en direct ;
- calcul exact avec `decimal.js`, remises et taxes par ligne ;
- devises internationales : USD, EUR, XAF, XOF, GBP, CAD, NGN, GHS, ZAR, AED et JPY ;
- trois modèles : Executive, Lumière et Héritage ;
- export PDF et PNG haute définition ;
- ajout de clients, produits et services ;
- sauvegarde locale automatique pour la démonstration ;
- connexion Google et persistance Firestore prêtes à configurer ;
- règles Firestore d’isolation multi-tenant ;
- animations, interface mobile et navigation tactile ;
- tests automatisés du moteur financier.

## Lancement local

Prérequis : Node.js 20 ou supérieur.

```bash
npm install
npm run dev
```

Ouvrez ensuite l’adresse indiquée par Vite.

## Vérifications

```bash
npm test
npm run build
```

Le dossier de production est généré dans `dist/`.

## Activation de Firebase

1. Créez ou associez un projet Firebase.
2. Activez Google dans **Authentication > Sign-in method**.
3. Créez une base Firestore.
4. Copiez `.env.example` vers `.env` et renseignez les variables `VITE_FIREBASE_*`.
5. Déployez `firestore.rules` et `firestore.indexes.json`.

Sans Firebase, l’application reste totalement utilisable comme démonstration locale persistante.

## Google AI Studio

Google AI Studio importe actuellement les projets existants depuis GitHub. Consultez `GOOGLE_AI_STUDIO.md` pour les instructions précises et le prompt de reprise.

## Structure essentielle

```text
src/
  components/       Composants partagés et aperçu de facture
  hooks/            Persistance locale
  lib/              Calculs, exports et Firebase
  pages/            Écrans du SaaS
  App.tsx            Orchestration de l’application
  styles.css         Design system principal
  styles-extra.css   Paramètres et responsive
docs/
  ARCHITECTURE.md    Architecture et règles techniques
```

## Passage en production

Avant une commercialisation réelle, ajoutez la gestion des abonnements, les invitations par e-mail, les journaux d’audit côté serveur, les sauvegardes automatisées et la validation juridique des profils fiscaux de chaque pays ciblé.

© 2026 Aurevia Invoice. Code fourni comme base de développement modifiable.
