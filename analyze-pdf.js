const fs = require("fs");
const { PDFDocument } = require("pdf-lib");

async function analyzePdf() {
  const pdfPath = "./app/pdfformtogrist/modele_pdf/geva 25 26 GUILLLAUME T .pdf";
  const pdfBytes = fs.readFileSync(pdfPath);
  const pdfDoc = await PDFDocument.load(pdfBytes);
  const form = pdfDoc.getForm();
  const fields = form.getFields();

  console.log(`\n📄 PDF Analysis: Found ${fields.length} form fields\n`);
  console.log("=".repeat(100));

  const fieldsByPrefix = {};

  fields.forEach((field) => {
    const name = field.getName();
    
    // Group by prefix (Personne1, Personne2, etc.)
    const parts = name.split("_");
    const prefix = parts[0] || "unknown";
    
    if (!fieldsByPrefix[prefix]) {
      fieldsByPrefix[prefix] = [];
    }
    
    fieldsByPrefix[prefix].push({
      name,
      type: field.constructor.name,
      value: field.getFullyQualifiedName ? field.getFullyQualifiedName() : "N/A"
    });
  });

  // Print grouped by prefix
  Object.keys(fieldsByPrefix).sort().forEach((prefix) => {
    console.log(`\n📦 ${prefix}:`);
    console.log("-".repeat(100));
    fieldsByPrefix[prefix].forEach((field) => {
      console.log(`  • ${field.name.padEnd(40)} [${field.type}]`);
    });
  });

  console.log("\n" + "=".repeat(100));
  console.log("\n📋 Raw field list (for copy-paste):");
  console.log("=".repeat(100));
  
  fields.forEach((field) => {
    const name = field.getName();
    console.log(`  "${name}",`);
  });
}

analyzePdf().catch(console.error);
