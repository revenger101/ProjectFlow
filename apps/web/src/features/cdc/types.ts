export type CdcSectionDef = { key: string; label: string };

export type Cdc = {
  id: string;
  projectId: string;
  clientId: string | null;
  title: string;
  status: string;
  draftSections: Record<string, string>;
  template: CdcSectionDef[];
  updatedAt: string;
};

export type SaveSectionResult = { id: string; savedAt: string };