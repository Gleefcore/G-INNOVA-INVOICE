# Modifier Aurevia Invoice dans Google AI Studio

La documentation officielle de Google AI Studio indique qu’un projet existant peut être importé depuis GitHub dans le mode **Build**.

## Procédure recommandée

1. Décompressez `Aurevia-Invoice-SaaS.zip`.
2. Créez un dépôt GitHub vide.
3. Envoyez tout le contenu du dossier `aurevia-invoice` dans ce dépôt.
4. Ouvrez [Google AI Studio](https://aistudio.google.com/).
5. Passez dans **Build**.
6. Cliquez sur le bouton **+** dans la zone de prompt.
7. Choisissez **Import from GitHub**.
8. Sélectionnez le dépôt Aurevia Invoice.
9. Laissez AI Studio installer les dépendances et ouvrir l’aperçu.

Documentation officielle : https://ai.google.dev/gemini-api/docs/aistudio-build-mode

> Google AI Studio ne propose pas actuellement l’import direct d’une archive ZIP locale. L’archive fournie contient néanmoins l’intégralité des fichiers ; GitHub sert simplement de passerelle d’import.

## Prompt de reprise conseillé

```text
Analyse entièrement ce projet React/TypeScript nommé Aurevia Invoice avant toute modification.
Conserve strictement son identité premium : bleu nuit #071426, blanc et or #D1AD61.
Conserve le moteur de calcul financier dans src/lib/money.ts, l’export PDF/PNG,
les trois modèles de facture et l’architecture multi-tenant Firebase.

Commence par lancer les tests et le build. Ensuite, aide-moi à poursuivre le développement
sans casser les écrans existants ni la compatibilité mobile.
```

## Demander à AI Studio d’activer Firebase

```text
Connecte ce projet à Firebase. Active l’authentification Google et Firestore.
Utilise les règles firestore.rules déjà présentes. Remplace progressivement la persistance
locale par un repository Firestore, tout en conservant un mode de démonstration sans configuration.
Ne place aucun secret dans le code client.
```
