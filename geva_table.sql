-- GEVA Table Setup for Grist
-- Creates table with 56 mapped columns for GEVA PDF import

CREATE TABLE geva_records (
  -- Élève Information (5 columns)
  nom_eleve TEXT,
  date_naissance_jour INTEGER,
  date_naissance_mois INTEGER,
  date_naissance_annee INTEGER,
  numero_dossier_mdph TEXT,
  
  -- Personne 1 (8 columns)
  personne1_nom_ligne1 TEXT,
  personne1_nom_ligne2 TEXT,
  personne1_adresse TEXT,
  personne1_code_postal TEXT,s
  personne1_ville TEXT,
  personne1_telephone TEXT,
  personne1_courriel TEXT,
  
  -- Personne 2 (8 columns)
  personne2_nom_ligne1 TEXT,
  personne2_nom_ligne2 TEXT,
  personne2_adresse TEXT,
  personne2_code_postal TEXT,
  personne2_ville TEXT,
  personne2_telephone TEXT,
  personne2_courriel TEXT,
  
  -- Personne 3 (8 columns)
  personne3_nom_ligne1 TEXT,
  personne3_nom_ligne2 TEXT,
  personne3_adresse TEXT,
  personne3_code_postal TEXT,
  personne3_ville TEXT,
  personne3_telephone TEXT,
  personne3_courriel TEXT,
  
  -- Participants (15 columns)
  participant1 TEXT,
  participant2 TEXT,
  participant3 TEXT,
  participant4 TEXT,
  participant5 TEXT,
  participant6 TEXT,
  participant7 TEXT,
  participant8 TEXT,
  participant9 TEXT,
  participant10 TEXT,
  participant11 TEXT,
  participant12 TEXT,
  participant13 TEXT,
  participant14 TEXT,
  participant15 TEXT,
  
  -- Fonctions (15 columns)
  fonction1 TEXT,
  fonction2 TEXT,
  fonction3 TEXT,
  fonction4 TEXT,
  fonction5 TEXT,
  fonction6 TEXT,
  fonction7 TEXT,
  fonction8 TEXT,
  fonction9 TEXT,
  fonction10 TEXT,
  fonction11 TEXT,
  fonction12 TEXT,
  fonction13 TEXT,
  fonction14 TEXT,
  fonction15 TEXT,
  
  -- PDF Attachments (2 columns)
  pdf_input ATTACHMENTS,
  pdf_output ATTACHMENTS
);

-- Create indexes for common searches
CREATE INDEX idx_eleve_nom ON geva_records(nom_eleve);
CREATE INDEX idx_personne1_nom ON geva_records(personne1_nom_ligne1);
CREATE INDEX idx_mdph ON geva_records(numero_dossier_mdph);

