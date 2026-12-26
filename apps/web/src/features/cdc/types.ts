export type CdcSectionDef = { key: string; label: string };

export type CdcAuthor = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
};

export type Cdc = {
  id: string;
  projectId: string;
  clientId: string | null;
  title: string;
  status: string;
  draftSections: Record<string, string>;
  currentVersionNumber: number;
  template: CdcSectionDef[];
  updatedAt: string;
};

export type SaveSectionResult = { id: string; savedAt: string };

export type CdcVersionSummary = {
  id: string;
  cdcId: string;
  number: number;
  authorId: string;
  author: CdcAuthor;
  comment: string | null;
  createdAt: string;
  isCurrent: boolean;
};

export type CdcVersionDetail = CdcVersionSummary & {
  sections: Record<string, string>;
  cdcTitle: string;
  template: CdcSectionDef[];
};
