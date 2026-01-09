#!/usr/bin/env node

/**
 * Generate Grist SQL for GEVA table creation
 */

const fs = require('fs');
const path = require('path');

console.log('📊 Grist GEVA Table Setup\n');

const columns = [
  // Élève
  { name: 'nom_eleve', type: 'Text', description: 'Nom de l\'élève' },
  { name: 'date_naissance_jour', type: 'Int', description: 'Jour de naissance' },
  { name: 'date_naissance_mois', type: 'Int', description: 'Mois de naissance' },
  { name: 'date_naissance_annee', type: 'Int', description: 'Année de naissance' },
  { name: 'numero_dossier_mdph', type: 'Text', description: 'Numéro MDPH' },
  
  // Personne 1
  { name: 'personne1_nom_ligne1', type: 'Text', description: 'Personne 1 - Nom ligne 1' },
  { name: 'personne1_nom_ligne2', type: 'Text', description: 'Personne 1 - Nom ligne 2' },
  { name: 'personne1_adresse', type: 'Text', description: 'Personne 1 - Adresse' },
  { name: 'personne1_code_postal', type: 'Text', description: 'Personne 1 - Code postal' },
  { name: 'personne1_ville', type: 'Text', description: 'Personne 1 - Ville' },
  { name: 'personne1_telephone', type: 'Text', description: 'Personne 1 - Téléphone' },
  { name: 'personne1_courriel', type: 'Text', description: 'Personne 1 - Courriel' },
  
  // Personne 2
  { name: 'personne2_nom_ligne1', type: 'Text', description: 'Personne 2 - Nom ligne 1' },
  { name: 'personne2_nom_ligne2', type: 'Text', description: 'Personne 2 - Nom ligne 2' },
  { name: 'personne2_adresse', type: 'Text', description: 'Personne 2 - Adresse' },
  { name: 'personne2_code_postal', type: 'Text', description: 'Personne 2 - Code postal' },
  { name: 'personne2_ville', type: 'Text', description: 'Personne 2 - Ville' },
  { name: 'personne2_telephone', type: 'Text', description: 'Personne 2 - Téléphone' },
  { name: 'personne2_courriel', type: 'Text', description: 'Personne 2 - Courriel' },
  
  // Personne 3
  { name: 'personne3_nom_ligne1', type: 'Text', description: 'Personne 3 - Nom ligne 1' },
  { name: 'personne3_nom_ligne2', type: 'Text', description: 'Personne 3 - Nom ligne 2' },
  { name: 'personne3_adresse', type: 'Text', description: 'Personne 3 - Adresse' },
  { name: 'personne3_code_postal', type: 'Text', description: 'Personne 3 - Code postal' },
  { name: 'personne3_ville', type: 'Text', description: 'Personne 3 - Ville' },
  { name: 'personne3_telephone', type: 'Text', description: 'Personne 3 - Téléphone' },
  { name: 'personne3_courriel', type: 'Text', description: 'Personne 3 - Courriel' },
];

// Add participants
for (let i = 1; i <= 15; i++) {
  columns.push({
    name: `participant${i}`,
    type: 'Text',
    description: `Participant ${i}`
  });
}

// Add fonctions
for (let i = 1; i <= 15; i++) {
  columns.push({
    name: `fonction${i}`,
    type: 'Text',
    description: `Fonction ${i}`
  });
}

// Add PDF columns
columns.push(
  { name: 'pdf_input', type: 'Attachments', description: 'PDF GEVA à importer' },
  { name: 'pdf_output', type: 'Attachments', description: 'Données extraites' }
);

console.log(`Total columns to create: ${columns.length}\n`);

console.log('📋 Column list for Grist UI:');
console.log('================================\n');

let group = '';
columns.forEach(col => {
  const colGroup = col.name.split('_')[0];
  if (colGroup !== group) {
    group = colGroup;
    console.log(`\n📦 ${group.toUpperCase()}`);
    console.log('---');
  }
  console.log(`  • ${col.name.padEnd(30)} | ${col.type.padEnd(12)} | ${col.description}`);
});

console.log('\n\n✅ Setup complete!');
console.log('📌 Create these columns in your Grist table to test the widget.');
console.log('🔗 Widget URL: http://localhost:3000/pdfformtogrist/agent');
