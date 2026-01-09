# Colonnes GEVASCO pour Grist

Pour tester le widget `pdfformtogrist/agent`, créez une table Grist avec ces colonnes:

## 📋 Information de l'élève (5 colonnes)
- `nom_eleve` (Text)
- `date_naissance_jour` (Int)
- `date_naissance_mois` (Int)
- `date_naissance_annee` (Int)
- `numero_dossier_mdph` (Text)

## 🗓️ Réunion & année scolaire (2 colonnes)
- `date_reunion_equipe_suivi` (Date)
- `date_annee_scolaire` (Text)

## 👥 Personne 1 - Contact Principal (8 colonnes)
- `personne1_nom_ligne1` (Text)
- `personne1_nom_ligne2` (Text)
- `personne1_adresse` (Text)
- `personne1_code_postal` (Text)
- `personne1_ville` (Text)
- `personne1_telephone` (Text)
- `personne1_courriel` (Text)

## 👥 Personne 2 (8 colonnes)
- `personne2_nom_ligne1` (Text)
- `personne2_nom_ligne2` (Text)
- `personne2_adresse` (Text)
- `personne2_code_postal` (Text)
- `personne2_ville` (Text)
- `personne2_telephone` (Text)
- `personne2_courriel` (Text)

## 👥 Personne 3 (8 colonnes)
- `personne3_nom_ligne1` (Text)
- `personne3_nom_ligne2` (Text)
- `personne3_adresse` (Text)
- `personne3_code_postal` (Text)
- `personne3_ville` (Text)
- `personne3_telephone` (Text)
- `personne3_courriel` (Text)

## 👨👩👧👦 Participants (15 colonnes)
- `participant1` à `participant15` (Text)

## 💼 Fonctions/Rôles (15 colonnes)
- `fonction1` à `fonction15` (Text)

## 📎 Attachements (2 colonnes)
- `pdf_input` (Attachments) - **OBLIGATOIRE** - Le PDF GEVA rempli à importer
- `pdf_output` (Attachments) - Optionnel - Pour stocker les données extraites (JSON ou XFDF au choix dans le widget)

---

## 🚀 Flux de test

1. **Créer la table** dans Grist avec les colonnes ci-dessus
2. **Ajouter un enregistrement** test
3. **Charger un PDF GEVA** rempli via la colonne `pdf_input`
4. **Ouvrir le widget** `/pdfformtogrist/agent`
5. **Cliquer "Preview PDF"** pour voir le PDF
6. **Cliquer "Analyze PDF"** pour découvrir les champs
- 7. **Cliquer "Continue to Import"** pour extraire les données, choisir le format de sortie (`JSON` ou `XFDF`) et, si nécessaire, télécharger le fichier généré depuis le bouton “Télécharger ce fichier”.
- 8. **Cliquer "Import to Grist"** pour remplir l'enregistrement et déposer le fichier dans `pdf_output` (si la colonne est mappée).

Les données seront automatiquement mappées aux colonnes Grist correspondantes.

---

**Note**: Si vous n'avez pas `pdf_input` configuré, le widget auto-détecte les colonnes de type Attachments.
