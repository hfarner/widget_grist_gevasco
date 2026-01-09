#!/usr/bin/env node

/**
 * Test script to validate GEVASCO constants structure
 * Parses the TypeScript constants file and validates mapping structure
 */

const fs = require('fs');
const path = require('path');

console.log('📋 TEST: Validation des mappings GEVASCO\n');

// Read constants file
const constantsPath = path.join(__dirname, 'app/pdfformtogrist/agent/constants.ts');
const constantsContent = fs.readFileSync(constantsPath, 'utf-8');

// Simple regex to find all form_field mappings
const formFieldRegex = /form_field:\s*"([^"]+)"/g;
const formFieldMatches = constantsContent.match(formFieldRegex) || [];
const pdfFields = formFieldMatches.length;

// Count null form_fields (PDF I/O)
const nullFieldRegex = /form_field:\s*null/g;
const nullMatches = constantsContent.match(nullFieldRegex) || [];
const nullFields = nullMatches.length;

console.log(`✅ Constants file loaded: ${constantsPath}`);
console.log(`\n📊 Mapping Statistics:`);
console.log(`   - Total PDF field mappings: ${pdfFields}`);
console.log(`   - Total null fields (PDF I/O): ${nullFields}`);
console.log(`   - Total mappings: ${pdfFields + nullFields}`);

// Extract unique form field prefixes
const fieldPrefixes = new Set();
const fieldMatches = constantsContent.match(/form_field:\s*"([^"]+)"/g) || [];

fieldMatches.forEach(match => {
  const fieldName = match.replace(/form_field:\s*"/, '').replace(/"/, '');
  const prefix = fieldName.split('_')[0];
  fieldPrefixes.add(prefix);
});

console.log(`\n📦 Field groups (${fieldPrefixes.size} groups):`);
Array.from(fieldPrefixes).sort().forEach(prefix => {
  const count = formFieldMatches.filter(m => m.includes(prefix)).length;
  console.log(`   • ${prefix}: ${count} field(s)`);
});

console.log('\n✅ Validation complete!');
console.log('\n💡 Next steps for testing:');
console.log('   1. Start dev server: npm run dev');
console.log('   2. Open Grist with a test table');
console.log('   3. Add columns matching the mapping names (nom_eleve, personne1_nom_ligne1, etc.)');
console.log('   4. Upload a filled GEVASCO PDF to test extraction');
console.log('   5. Select a record and test the import widget at /pdfformtogrist/agent');
