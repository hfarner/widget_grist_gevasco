import { PDFDocument, PDFTextField, PDFCheckBox } from "pdf-lib";

/**
 * Discover all form fields in a PDF and return metadata for debugging/mapping.
 * This helps identify available fields and their current values.
 */
export async function discoverPdfFields(
  pdfBytes: Uint8Array,
): Promise<Record<string, any>> {
  console.log("[discoverPdfFields] Starting with", pdfBytes.length, "bytes");
  const pdfDoc = await PDFDocument.load(pdfBytes);
  console.log("[discoverPdfFields] PDF loaded successfully");
  const form = pdfDoc.getForm();
  const fieldsList: Record<string, any> = {};

  try {
    const fields = (form as any).getFields ? (form as any).getFields() : [];
    console.log(`[discoverPdfFields] Found ${fields.length} form fields in PDF`);

    if (fields.length === 0) {
      console.warn("[discoverPdfFields] WARNING: No form fields found in PDF!");
    }

    for (const field of fields) {
      try {
        const name = typeof field.getName === "function" ? field.getName() : undefined;
        if (!name) {
          console.warn("[discoverPdfFields] Skipping field with no name");
          continue;
        }

        let value: any = null;
        let type = "unknown";

        if (field instanceof PDFTextField) {
          type = "text";
          value = field.getText() || null;
        } else if (field instanceof PDFCheckBox) {
          type = "checkbox";
          value = field.isChecked();
        } else if (typeof (field as any).getSelected === "function") {
          type = "dropdown/radio";
          try {
            value = (field as any).getSelected();
          } catch (e) {
            console.warn(`[discoverPdfFields] Error getting selected value for ${name}:`, e);
            value = null;
          }
        }

        fieldsList[name] = {
          name,
          type,
          value,
        };

        console.log(`[discoverPdfFields]   [${type}] ${name} = ${JSON.stringify(value)}`);
      } catch (e) {
        console.warn(`[discoverPdfFields] Error inspecting field:`, e);
      }
    }
  } catch (e) {
    console.warn(`[discoverPdfFields] Error enumerating fields:`, e);
  }

  console.log("[discoverPdfFields] Complete field list (", Object.keys(fieldsList).length, " fields):", fieldsList);
  return fieldsList;
}
