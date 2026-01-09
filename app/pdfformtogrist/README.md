# PDF Form → Grist (GEVA)

Ce widget importe le contenu d’un formulaire PDF (GEVA 25/26) vers une table Grist.

## Fonctionnalités principales

- **Auto-détection du PDF** : le widget retrouve la colonne `pdf_input` configurée dans les options et, à défaut, cherche la première colonne Attachments contenant un fichier.
- **Workflow en 4 étapes** :
  1. **Preview** – affiche la première page du PDF pour vérifier le bon fichier.
  2. **Analyze** – recense tous les champs détectés via `pdf-lib`.
  3. **Review** – montre les 180+ champs mappés et leurs valeurs extraites.
  4. **Import** – applique les valeurs dans la ligne sélectionnée en respectant les mappings.
- **Export personnalisable** : en complément de l’écriture dans Grist, le widget peut sauvegarder les données extraites dans `pdf_output` en JSON brut ou en XFDF standard. Ce même fichier est téléchargeable localement depuis l’étape “Review”.

## Configuration côté Grist

1. Créer une table contenant les 60 colonnes décrites dans `GEVA_COLONNES_GRIST.md`.
2. Ajouter au minimum :
   - `pdf_input` (type **Attachments**) – obligatoire, contient le formulaire à importer.
   - `pdf_output` (type **Attachments**) – optionnel, reçoit le fichier JSON/XFDF généré.
3. Dans les paramètres du widget, mapper chaque colonne Grist vers son homologue PDF. Les noms utilisés sont définis dans `app/pdfformtogrist/agent/constants.ts`.

## Utilisation

1. Lancer `npm run dev` et pointer le widget (ex. `http://localhost:3000/pdfformtogrist/agent`) depuis une vue Custom Grist.
2. Sélectionner une ligne contenant un PDF dans `pdf_input`.
3. Suivre les étapes **Preview → Analyze → Review → Import**.
4. Pendant l’étape Review :
   - choisir le format de sortie (`JSON` ou `XFDF`) ;
   - télécharger le fichier pour archivage local si besoin ;
   - lancer “Importer dans Grist” afin de mettre à jour la ligne et, si configuré, de pousser le fichier dans `pdf_output`.

## Changer ou ajouter des champs

Les correspondances PDF ↔︎ Grist se trouvent dans `app/pdfformtogrist/agent/constants.ts`. Pour supporter un nouveau champ :

1. Ajouter une entrée dans `COLUMN_MAPPING_NAMES` avec `name`, `title`, `type` et `form_field`.
2. Si le champ est obligatoire, laisser `optional: false` afin de reporter les anomalies lors de l’extraction.
3. Adapter le schéma de votre table Grist.

> 💡 `extractPdfFields.ts` fonctionne uniquement sur la base de ces mappings : tant que les noms de colonnes correspondent, aucune modification supplémentaire n’est nécessaire.
