"use client";

import { useState, useEffect } from "react";
import { PDFDocument } from "pdf-lib";
import { useGristEffect } from "../../../lib/grist/hooks";
import { Title } from "../../../components/Title";
import { Configuration } from "../../../components/Configuration";
import { Footer } from "../../../components/Footer";
import { WidgetColumnMap } from "grist/CustomSectionAPI";
import { RowRecord } from "grist/GristData";
import { PdfPreview } from "../PdfPreview";
import { downloadAttachment, uploadAttachment } from "../attachments";
import { addObjectInRecord } from "../../../lib/grist/plugin-api";
import { extractFieldsFromPdf } from "./extractPdfFields";
import { discoverPdfFields } from "../discoverPdfFields";
import { COLUMN_MAPPING_NAMES, NO_DATA_MESSAGES, TITLE } from "./constants";

interface GristData {
  records: RowRecord[];
  mappings: WidgetColumnMap;
}

const PdfFormToGristWidget = () => {
  // States
  const [gristData, setGristData] = useState<GristData | null>(null);
  const [currentStep, setCurrentStep] = useState<"init" | "preview" | "analyze" | "review" | "error">("init");
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [discoveredFields, setDiscoveredFields] = useState<Record<string, any> | null>(null);
  const [extractedData, setExtractedData] = useState<Record<string, any> | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [pdfOutputFormat, setPdfOutputFormat] = useState<"json" | "xfdf">("json");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Helpers
  const mappingsIsReady = (mappings: WidgetColumnMap) => {
    return Object.values(COLUMN_MAPPING_NAMES).every((config) => mappings[config.name] !== undefined);
  };
  const getColumnIdForMapping = (
    mappings: WidgetColumnMap,
    mappedName: string,
  ): string | null => {
    for (const [columnId, mappingValue] of Object.entries(mappings)) {
      if (Array.isArray(mappingValue)) {
        if (mappingValue.includes(mappedName)) return columnId;
      } else if (mappingValue === mappedName) {
        return columnId;
      }
    }
    return null;
  };
  const filteredDataEntries = (data: Record<string, any>) =>
    Object.entries(data).filter(([key]) => !String(key).startsWith("__"));
  const escapeXml = (value: string) =>
    value
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  const getFormFieldNameForExport = (columnName: string) => {
    for (const config of Object.values(COLUMN_MAPPING_NAMES)) {
      if (config.name === columnName) {
        if (typeof config.form_field === "string") {
          return config.form_field;
        }
      }
    }
    return columnName;
  };

  const buildPdfOutputFile = (
    recordId: number,
    data: Record<string, any>,
    format: "json" | "xfdf",
  ) => {
    const cleanedEntries = filteredDataEntries(data);
    const cleanedValues = Object.fromEntries(cleanedEntries);
    const timestamp = Date.now();

    if (format === "xfdf") {
      const fieldsXml = cleanedEntries
        .map(([name, value]) => {
          const pdfFieldName = getFormFieldNameForExport(name);
          return `    <field name="${escapeXml(pdfFieldName)}">\n      <value>${escapeXml(
            typeof value === "object" ? JSON.stringify(value) : String(value),
          )}</value>\n    </field>`;
        })
        .join("\n");
      const xfdf = `<?xml version="1.0" encoding="UTF-8"?>\n<xfdf xmlns="http://ns.adobe.com/xfdf/" xml:space="preserve">\n  <fields>\n${fieldsXml}\n  </fields>\n</xfdf>`;
      return {
        blob: new Blob([xfdf], {
          type: "application/vnd.adobe.xfdf",
        }),
        filename: `pdf_import_${recordId}_${timestamp}.xfdf`,
      };
    }

    const payload = {
      recordId,
      extractedAt: new Date().toISOString(),
      values: cleanedValues,
    };
    return {
      blob: new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
      }),
      filename: `pdf_import_${recordId}_${timestamp}.json`,
    };
  };

  // Initialize Grist connection
  useGristEffect(() => {
    grist.ready({
      columns: Object.values(COLUMN_MAPPING_NAMES),
      requiredAccess: "full",
    });

    grist.onRecord((record, mappings) => {
      if (mappings && record) {
        setGristData({ records: [record], mappings });
      }
    });
  }, []);

  // Auto-load PDF when gristData changes
  useEffect(() => {
    if (!gristData) return;

    const loadPdf = async () => {
      try {
        setCurrentStep("init");
        setErrorMsg(null);
        setPdfBytes(null);
        setPreviewUrl(null);
        setDiscoveredFields(null);
        setExtractedData(null);

        // Find the PDF_INPUT column ID - look for it in mappings
        const pdfInputColumnName = COLUMN_MAPPING_NAMES.PDF_INPUT.name; // "pdf_input"
        let pdfColumnId: string | null = getColumnIdForMapping(
          gristData.mappings,
          pdfInputColumnName,
        );

        // Strategy 2: If not found, look for any Attachments column in the record
        if (!pdfColumnId) {
          const record = gristData.records[0] as Record<string, any>;
          for (const [colId, value] of Object.entries(record)) {
            if (Array.isArray(value) && value.length > 0 && typeof value[0] === "number") {
              // This looks like an attachment column
              pdfColumnId = colId;
              console.log("[loadPdf] Found attachment column:", colId);
              break;
            }
          }
        }

        if (!pdfColumnId) {
          setErrorMsg("Aucun PDF attaché trouvé dans cet enregistrement");
          setCurrentStep("error");
          return;
        }

        // Get attachment from record
        const record = gristData.records[0] as Record<string, any>;
        const attachmentValue = record[pdfColumnId];

        if (!attachmentValue || !Array.isArray(attachmentValue) || !attachmentValue[0]) {
          setErrorMsg("Aucun PDF attaché à cet enregistrement");
          setCurrentStep("error");
          return;
        }

        const attachmentId = Number(attachmentValue[0]);

        // Download PDF
        setIsProcessing(true);
        const arrayBuffer = await downloadAttachment(attachmentId);
        const bytes = new Uint8Array(arrayBuffer);

        if (bytes.length === 0) {
          setErrorMsg("Le PDF téléchargé est vide");
          setCurrentStep("error");
          return;
        }

        setPdfBytes(bytes);

        // Generate preview
        const pdfDoc = await PDFDocument.load(bytes);
        const newPdfDoc = await PDFDocument.create();
        const [firstPage] = await newPdfDoc.copyPages(pdfDoc, [0]);
        newPdfDoc.addPage(firstPage);
        const previewBytes = await newPdfDoc.save();

        const blob = new Blob([new Uint8Array(previewBytes)], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        setPreviewUrl(url);
        setCurrentStep("preview");
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        setErrorMsg(msg);
        setCurrentStep("error");
      } finally {
        setIsProcessing(false);
      }
    };

    loadPdf();
  }, [gristData]);

  // Clean up blob URLs
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // Handle "Analyser le PDF" button
  const handleAnalyze = async () => {
    if (!pdfBytes) return;
    try {
      setIsProcessing(true);
      const fields = await discoverPdfFields(pdfBytes);
      setDiscoveredFields(fields);
      setCurrentStep("analyze");
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      setErrorMsg(msg);
      setCurrentStep("error");
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle "Continuer vers l'import" button (from analyze step)
  const handleContinueFromAnalyze = async () => {
    if (!pdfBytes) return;
    try {
      setIsProcessing(true);
      const extracted = await extractFieldsFromPdf(pdfBytes);
      setExtractedData(extracted);
      setCurrentStep("review");
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      setErrorMsg(msg);
      setCurrentStep("error");
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle "Importer dans Grist" button
  const handleImport = async () => {
    if (!extractedData || !gristData?.records[0] || !gristData?.mappings) return;

    try {
      setIsProcessing(true);
      const record = gristData.records[0];
      const mappings = gristData.mappings;

      // Build patch: map extracted column names to Grist column IDs
      const patch: Record<string, any> = {};

      for (const [colName, value] of Object.entries(extractedData)) {
        if (String(colName).startsWith("__")) continue; // Skip internal keys
        const actualColumnId = getColumnIdForMapping(mappings, colName);
        if (actualColumnId) {
          patch[actualColumnId] = value;
        }
      }

      // Optionally store the extracted payload as JSON in pdf_output
      const pdfOutputColumnName = COLUMN_MAPPING_NAMES.PDF_OUTPUT.name;
      const pdfOutputColumnId = getColumnIdForMapping(
        mappings,
        pdfOutputColumnName,
      );
      if (pdfOutputColumnId) {
        try {
          const file = buildPdfOutputFile(
            record.id,
            extractedData,
            pdfOutputFormat,
          );
          const attachmentId = await uploadAttachment(file.blob, file.filename);
          patch[pdfOutputColumnId] = [grist.GristObjCode.List, attachmentId];
        } catch (error) {
          console.warn("Impossible de remplir pdf_output :", error);
        }
      }

      if (Object.keys(patch).length === 0) {
        alert("Aucun champ mappé à importer");
        return;
      }

      await addObjectInRecord(record.id, patch as any);
      alert("Données importées avec succès !");
      setExtractedData(null);
      setCurrentStep("preview");
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      setErrorMsg(msg);
      setCurrentStep("error");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadExtracted = () => {
    if (!extractedData || !gristData?.records[0]) return;
    try {
      const file = buildPdfOutputFile(
        gristData.records[0].id,
        extractedData,
        pdfOutputFormat,
      );
      const url = URL.createObjectURL(file.blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = file.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Échec du téléchargement local :", error);
    }
  };

  const handleCancel = () => {
    setExtractedData(null);
    setDiscoveredFields(null);
    setCurrentStep("preview");
  };

  // Loading state
  if (!gristData || currentStep === "init") {
    return <Title title={TITLE} />;
  }

  // Check mappings
  if (!mappingsIsReady(gristData.mappings)) {
    return (
      <div>
        <Title title={TITLE} />
        <Configuration>
          <p>{NO_DATA_MESSAGES.NO_MAPPING}</p>
        </Configuration>
        <Footer dataSource={<span>Importer PDF vers Grist</span>} />
      </div>
    );
  }

  // Error state
  if (currentStep === "error") {
    return (
      <div style={{ padding: "20px", color: "red" }}>
        <Title title={`${TITLE} - Erreur`} />
        <p>Erreur: {errorMsg}</p>
        <button onClick={() => window.location.reload()}>Recharger</button>
      </div>
    );
  }

  // Analyze state: show discovered form fields
  if (currentStep === "analyze" && discoveredFields) {
    return (
      <div style={{ width: "100%", height: "100vh", display: "flex", flexDirection: "column" }}>
        <Title title="Analyser les champs du formulaire PDF" />
        <div style={{ padding: "20px", flex: 1, overflowY: "auto" }}>
          <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16, flexWrap: "wrap" }}>
            <label style={{ fontWeight: 600 }}>
              Format du fichier pdf_output :
              <select
                value={pdfOutputFormat}
                onChange={(event) =>
                  setPdfOutputFormat(event.target.value as "json" | "xfdf")
                }
                style={{ marginLeft: 8 }}
              >
                <option value="json">Brut (JSON)</option>
                <option value="xfdf">XFDF (standard Adobe)</option>
              </select>
            </label>
            <button
              type="button"
              onClick={handleDownloadExtracted}
              disabled={isProcessing}
              style={{ padding: "6px 14px", borderRadius: 4 }}
            >
              Télécharger ce fichier
            </button>
          </div>
          <p style={{ marginBottom: "12px", color: "#666" }}>
            Champs détectés : {Object.keys(discoveredFields).length}
          </p>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #ccc" }}>
                <th style={{ textAlign: "left", padding: "10px" }}>Nom du champ</th>
                <th style={{ textAlign: "left", padding: "10px" }}>Type</th>
                <th style={{ textAlign: "left", padding: "10px" }}>Valeur</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(discoveredFields).map(([name, info]) => (
                <tr key={name} style={{ borderBottom: "1px solid #eee" }}>
                  <td style={{ padding: "8px", fontFamily: "monospace" }}>{name}</td>
                  <td style={{ padding: "8px" }}>
                    {typeof info === "object" ? info.type : "unknown"}
                  </td>
                  <td style={{ padding: "8px" }}>
                    {typeof info === "object" ? JSON.stringify(info.value) : JSON.stringify(info)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ padding: "20px", textAlign: "center", borderTop: "1px solid #ccc", display: "flex", gap: "10px", justifyContent: "center" }}>
          <button className="primary" onClick={handleContinueFromAnalyze} disabled={isProcessing} style={{ backgroundColor: "#16B378" }}>
            Continuer vers l&apos;import
          </button>
          <button onClick={handleCancel} disabled={isProcessing} style={{ padding: "10px 20px", border: "1px solid #ccc", borderRadius: "4px", cursor: "pointer" }}>
            Annuler
          </button>
        </div>
      </div>
    );
  }

  // Review state: show extracted data
  if (currentStep === "review" && extractedData) {
    return (
      <div style={{ width: "100%", height: "100vh", display: "flex", flexDirection: "column" }}>
        <Title title="Vérifier les données extraites" />
        <div style={{ padding: "20px", flex: 1, overflowY: "auto" }}>
          {extractedData.__issues && (
            <div style={{ marginBottom: 12, color: "#b45309" }}>
              <strong>Problèmes détectés :</strong>
              <ul>
                {Array.isArray(extractedData.__issues) ? extractedData.__issues.map((it: any, i: number) => <li key={i}>{String(it)}</li>) : null}
              </ul>
            </div>
          )}
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #ccc" }}>
                <th style={{ textAlign: "left", padding: "10px" }}>Colonne</th>
                <th style={{ textAlign: "left", padding: "10px" }}>Valeur extraite</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(extractedData).map(([key, value]) => (
                <tr key={key} style={{ borderBottom: "1px solid #eee" }}>
                  <td style={{ padding: "8px", fontWeight: "bold" }}>
                    {key}
                  </td>
                  <td style={{ padding: "8px" }}>
                    {typeof value === "object"
                      ? JSON.stringify(value)
                      : String(value)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ padding: "20px", textAlign: "center", borderTop: "1px solid #ccc", display: "flex", gap: "10px", justifyContent: "center" }}>
          <button
            className="primary"
            onClick={handleImport}
            disabled={isProcessing}
            style={{ backgroundColor: "#16B378" }}
          >
            Importer dans Grist
          </button>
          <button
            onClick={handleCancel}
            disabled={isProcessing}
            style={{
              padding: "10px 20px",
              border: "1px solid #ccc",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            Annuler
          </button>
        </div>
      </div>
    );
  }

  // Preview state: show PDF with analyze button
  return (
    <div style={{ width: "100%", height: "100vh", display: "flex", flexDirection: "column" }}>
      <Title title={TITLE} />
      <div style={{ padding: "0 10px", flex: 1, display: "flex", flexDirection: "column", minHeight: 0 }}>
        {isProcessing && <div style={{ padding: "20px", textAlign: "center" }}>Traitement en cours...</div>}
        {previewUrl ? (
          <>
            <PdfPreview previewUrl={previewUrl} />
            <div style={{ padding: "10px 0 20px 0", textAlign: "center", display: "flex", gap: "10px", justifyContent: "center" }}>
              <button
                className="primary"
                onClick={handleAnalyze}
                disabled={isProcessing}
                style={{ marginRight: 8 }}
              >
                Analyser le PDF
              </button>
            </div>
          </>
        ) : (
          <div style={{ padding: "20px" }}>
            <p>Aucun fichier PDF attaché ou chargement en cours...</p>
            {errorMsg && <p style={{ color: "red" }}>Erreur: {errorMsg}</p>}
          </div>
        )}
      </div>
      <Footer dataSource={<span>Import PDF vers Grist</span>} />
    </div>
  );
};

export default PdfFormToGristWidget;
