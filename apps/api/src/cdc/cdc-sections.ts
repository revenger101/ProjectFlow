// Section template of a CDC (6.2). Starting list, to confirm with the Product Owner.
export const CDC_SECTIONS = [
  { key: 'contexte', label: 'Contexte' },
  { key: 'objectifs', label: 'Objectifs' },
  { key: 'perimetre', label: 'P\u00e9rim\u00e8tre' },
  { key: 'besoins-fonctionnels', label: 'Besoins fonctionnels' },
  { key: 'besoins-non-fonctionnels', label: 'Besoins non fonctionnels' },
  { key: 'contraintes', label: 'Contraintes' },
  { key: 'livrables', label: 'Livrables' },
  { key: 'planning', label: 'Planning' },
  { key: 'budget', label: 'Budget' },
  { key: 'criteres-acceptation', label: "Crit\u00e8res d'acceptation" },
] as const;

export type CdcSectionKey = (typeof CDC_SECTIONS)[number]['key'];

export function isSectionKey(key: string): key is CdcSectionKey {
  return CDC_SECTIONS.some((s) => s.key === key);
}

/** A draft with every section empty. */
export function emptySections(): Record<CdcSectionKey, string> {
  return Object.fromEntries(CDC_SECTIONS.map((s) => [s.key, ''])) as Record<CdcSectionKey, string>;
}