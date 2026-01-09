import { PDFDocument, PDFTextField, PDFCheckBox } from "pdf-lib";
import { COLUMN_MAPPING_NAMES } from "./constants";

type BaseColumnMappingConfig = {
  name: string;
  title: string;
  type: string;
  optional: boolean;
};

type ColumnMappingConfig =
  | (BaseColumnMappingConfig & { form_field: string | null })
  | (BaseColumnMappingConfig & { form_field: Record<string, string> });

/**
 * Extract form field values from a PDF and map them to Grist column names
 * according to COLUMN_MAPPING_NAMES configuration for PDF -> Grist widget.
 */
export async function extractFieldsFromPdf(
  pdfBytes: Uint8Array,
): Promise<Record<string, any>> {
  const pdfDoc = await PDFDocument.load(pdfBytes);
  const form = pdfDoc.getForm();
  const patch: Record<string, any> = {};
  const issues: string[] = [];

  // List available field names to allow case-insensitive matching
  let availableFieldNames: string[] = [];
  try {
    const fields = (form as any).getFields ? (form as any).getFields() : [];
    availableFieldNames = fields
      .map((f: any) => {
        try {
          return typeof f.getName === "function" ? f.getName() : undefined;
        } catch (e) {
          return undefined;
        }
      })
      .filter(Boolean) as string[];
  } catch (e) {
    // ignore — mocked environments may not support getFields
  }

  const mappingsEntries = Object.entries(
    COLUMN_MAPPING_NAMES,
  ) as Array<[keyof typeof COLUMN_MAPPING_NAMES, ColumnMappingConfig]>;

  for (const [key, config] of mappingsEntries) {
    if (key === "PDF_INPUT" || key === "PDF_OUTPUT") continue;

    const columnId = config.name;
    const fieldMapping = config.form_field;

    try {
      // DateTime fields: assemble date+time if present
      // Checkbox / choice mappings (objects)
      if (typeof fieldMapping === "object" && fieldMapping !== null) {
        let found = false;
        for (const mapKey of Object.keys(fieldMapping)) {
          const pdfFieldName = (fieldMapping as Record<string, any>)[mapKey];
          let pdfField = form.getFieldMaybe(pdfFieldName);
          if (!pdfField) {
            const foundName = availableFieldNames.find(
              (n) => n.toLowerCase() === String(pdfFieldName).toLowerCase(),
            );
            if (foundName) pdfField = form.getFieldMaybe(foundName);
          }
          if (pdfField instanceof PDFCheckBox) {
            if (pdfField.isChecked()) {
              if (config.type === "Bool") {
                patch[columnId] = mapKey === "true" || mapKey === "True";
              } else {
                patch[columnId] = mapKey;
              }
              found = true;
              break;
            }
          } else if ((pdfField as any)?.getSelected) {
            try {
              const sel = (pdfField as any).getSelected();
              if (sel) {
                patch[columnId] = sel;
                found = true;
                break;
              }
            } catch (e) {
              // ignore
            }
          }
        }
        if (found) continue;
        if (!config.optional) {
          issues.push(`No selection found for choice/checkbox ${columnId}`);
        }
      }

      // Text fields
      if (typeof fieldMapping === "string") {
        let field = form.getFieldMaybe(fieldMapping);
        if (!field) {
          const foundName = availableFieldNames.find(
            (n) => n.toLowerCase() === String(fieldMapping).toLowerCase(),
          );
          if (foundName) field = form.getFieldMaybe(foundName);
        }
        if (!field) {
          if (!config.optional) {
            issues.push(`Field not found in PDF for ${columnId} (tried "${fieldMapping}")`);
          }
          continue;
        }
        if (field instanceof PDFTextField) {
          const text = field.getText();
          if (text !== undefined && text !== null && String(text).trim() !== "") {
            patch[columnId] = text;
          }
        } else if ((field as any)?.isChecked) {
          try {
            if ((field as any).isChecked()) patch[columnId] = true;
          } catch (e) {
            // ignore
          }
        }
      }
    } catch (err) {
      console.warn(`Error extracting field ${String(fieldMapping)}:`, err);
    }
  }

  if (issues.length > 0) {
    console.warn("[extractFieldsFromPdf] Issues while extracting:", issues);
    patch.__issues = issues;
  }

  console.log("[extractFieldsFromPdf] Extracted data:", patch);
  return patch;
}
