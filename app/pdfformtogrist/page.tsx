"use client";

const PdfFormToGristHome = () => (
  <div style={{ padding: "20px", maxWidth: 900, lineHeight: 1.6 }}>
    <h1>PDF Form -&gt; Grist (GEVA)</h1>
    <p>
      Ce widget importe les champs d'un formulaire PDF GEVA 25/26 dans une table
      Grist. Il détecte automatiquement la colonne <b>pdf_input</b> (ou le
      premier champ Attachments trouvé), extrait les valeurs, les affiche pour
      contrôle et peut renvoyer un export JSON ou XFDF dans <b>pdf_output</b>.
    </p>

    <h2>Fonctionnement</h2>
    <ol>
      <li>
        Ajouter le widget <b>/pdfformtogrist/import</b> comme vue Custom dans
        votre document Grist.
      </li>
      <li>
        Mapper les colonnes Grist vers les champs PDF (noms définis dans{" "}
        <code>COLUMN_MAPPING_NAMES</code>).
      </li>
      <li>
        Sélectionner une ligne avec un PDF attaché dans <b>pdf_input</b> puis
        suivre les étapes : Preview -&gt; Analyze -&gt; Review -&gt; Import.
      </li>
      <li>
        Lors de l'étape Review, choisir le format de sortie (JSON ou XFDF) et
        lancer l'import vers Grist (et éventuellement vers <b>pdf_output</b>).
      </li>
    </ol>

    <h2>Prérequis</h2>
    <ul>
      <li>Table Grist contenant les colonnes décrites dans GEVA_COLONNES_GRIST.md</li>
      <li>Au moins une colonne Attachments : <b>pdf_input</b> (obligatoire)</li>
      <li><b>pdf_output</b> en Attachments si vous souhaitez stocker l'export</li>
    </ul>

    <p>
      Ce widget utilise <code>pdf-lib</code> pour analyser le formulaire. Il
      fonctionne sans configuration supplémentaire dès lors que les mappings
      Grist vers PDF sont alignés.
    </p>
  </div>
);

export default PdfFormToGristHome;
