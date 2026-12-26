"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { PERMISSIONS, type RoleCode } from "@projectflow/shared";
import { useAuth } from "@/features/auth/auth-provider";
import { createCdc, fetchProjectCdc, saveSection } from "../api";
import type { Cdc, CdcVersionDetail } from "../types";
import { CdcVersionsTab } from "./CdcVersionsTab";
import { CreateVersionDialog } from "./CreateVersionDialog";

const AUTOSAVE_DELAY = 2000;

const TEXT = {
  heading: "Cahier des charges",
  description:
    "R\u00e9digez les sections du cahier des charges. Vos modifications sont enregistr\u00e9es automatiquement.",
  loadError: "Impossible de charger le CDC.",
  createError: "Impossible de cr\u00e9er le CDC.",
  noCdc: "Aucun cahier des charges pour ce projet.",
  titleLabel: "Titre du CDC",
  create: "Cr\u00e9er le CDC",
  creating: "Cr\u00e9ation\u2026",
  sections: "Sections",
  placeholder: "R\u00e9digez cette section\u2026",
  saving: "Enregistrement\u2026",
  readOnly: "Lecture seule",
  dirty: "Modifications non enregistr\u00e9es",
  failed: "\u00c9chec de l'enregistrement",
  tabEditor: "R\u00e9daction",
  tabVersions: "Versions",
} as const;

const STATUS_LABEL: Record<string, string> = {
  DRAFT: "Brouillon",
  IN_REVIEW: "En relecture",
  VALIDATED: "Valid\u00e9",
};

type SaveState = "idle" | "dirty" | "saving" | "saved" | "error";
type Load =
  | { kind: "loading" }
  | { kind: "error" }
  | { kind: "empty" }
  | { kind: "ready"; cdc: Cdc };

export function CdcEditor({ projectId }: { projectId: string }) {
  const { user, loading: authLoading } = useAuth();
  const canEdit = !!user && (PERMISSIONS["cdc:edit"] as readonly string[]).includes(user.role as RoleCode);
  const [load, setLoad] = useState<Load>({ kind: "loading" });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchProjectCdc(projectId)
      .then((cdc) => {
        if (!cancelled) setLoad(cdc ? { kind: "ready", cdc } : { kind: "empty" });
      })
      .catch(() => {
        if (!cancelled) setLoad({ kind: "error" });
      });
    return () => {
      cancelled = true;
    };
  }, [projectId, reloadKey]);

  return (
    <>
      <PageHeader title={TEXT.heading} description={TEXT.description} />
      {load.kind === "loading" && <Skeleton className="h-96 w-full" />}
      {load.kind === "empty" && !canEdit && !authLoading && (
        <p className="text-muted-foreground text-sm">{TEXT.noCdc}</p>
      )}
      {load.kind === "error" && (
        <p role="alert" className="text-destructive text-sm">
          {TEXT.loadError}
        </p>
      )}
      {load.kind === "empty" && canEdit && (
        <CreateCdc
          projectId={projectId}
          onCreated={() => {
            setLoad({ kind: "loading" });
            setReloadKey((k) => k + 1);
          }}
        />
      )}
      {load.kind === "ready" && <CdcWorkspace cdc={load.cdc} canEdit={canEdit} />}
    </>
  );
}

function CreateCdc({ projectId, onCreated }: { projectId: string; onCreated: () => void }) {
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setBusy(true);
    setError(null);
    try {
      await createCdc(projectId, { title: title.trim() });
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : TEXT.createError);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex max-w-md flex-col gap-4">
      <p className="text-muted-foreground text-sm">{TEXT.noCdc}</p>
      {error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
      <div className="flex flex-col gap-2">
        <Label htmlFor="cdc-title">{TEXT.titleLabel}</Label>
        <Input
          id="cdc-title"
          value={title}
          maxLength={200}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>
      <Button type="submit" disabled={busy || !title.trim()} className="w-fit">
        {busy ? TEXT.creating : TEXT.create}
      </Button>
    </form>
  );
}

function indicator(state: SaveState, savedAt: Date | null): string {
  if (state === "saving") return TEXT.saving;
  if (state === "dirty") return TEXT.dirty;
  if (state === "error") return TEXT.failed;
  if (state === "saved" && savedAt) {
    const time = savedAt.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
    return `Enregistr\u00e9 \u00e0 ${time}`;
  }
  return "";
}

type WorkspaceTab = "editor" | "versions";

function CdcWorkspace({ cdc, canEdit }: { cdc: Cdc; canEdit: boolean }) {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("editor");
  const [currentVersionNumber, setCurrentVersionNumber] = useState(
    cdc.currentVersionNumber ?? 0,
  );
  const [versionsRefreshKey, setVersionsRefreshKey] = useState(0);
  const [drafts, setDrafts] = useState<Record<string, string>>(cdc.draftSections);
  const [activeKey, setActiveKey] = useState(cdc.template[0].key);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const draftsRef = useRef<Record<string, string>>(cdc.draftSections);

  const persist = useCallback(
    async (key: string, content: string) => {
      setSaveState("saving");
      try {
        const res = await saveSection(cdc.id, key, content);
        setSavedAt(new Date(res.savedAt));
        setSaveState(Object.keys(timers.current).length === 0 ? "saved" : "dirty");
      } catch {
        setSaveState("error");
      }
    },
    [cdc.id],
  );

  const flushPendingSaves = useCallback(async () => {
    const entries = Object.entries(timers.current);
    if (entries.length === 0) return;
    timers.current = {};
    setSaveState("saving");
    const results = await Promise.all(
      entries.map(([key, timer]) => {
        clearTimeout(timer);
        return saveSection(cdc.id, key, draftsRef.current[key] ?? "");
      }),
    );
    const last = results[results.length - 1];
    if (last) setSavedAt(new Date(last.savedAt));
    setSaveState("saved");
  }, [cdc.id]);

  function onChange(value: string) {
    if (!canEdit) return;
    const key = activeKey;
    const next = { ...draftsRef.current, [key]: value };
    draftsRef.current = next;
    setDrafts(next);
    setSaveState("dirty");
    clearTimeout(timers.current[key]);
    // Autosave 2 seconds after the last keystroke
    timers.current[key] = setTimeout(() => {
      delete timers.current[key];
      void persist(key, draftsRef.current[key] ?? "");
    }, AUTOSAVE_DELAY);
  }

  function handleVersionCreated(version: CdcVersionDetail) {
    setCurrentVersionNumber(version.number);
    setVersionsRefreshKey((k) => k + 1);
  }

  // Leaving the page: send the pending edits right away.
  useEffect(() => {
    return () => {
      for (const [key, timer] of Object.entries(timers.current)) {
        clearTimeout(timer);
        void saveSection(cdc.id, key, draftsRef.current[key] ?? "");
      }
    };
  }, [cdc.id]);

  const activeLabel = cdc.template.find((s) => s.key === activeKey)?.label ?? "";
  const message = canEdit ? indicator(saveState, savedAt) : TEXT.readOnly;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-medium">{cdc.title}</span>
          <Badge variant="secondary">{STATUS_LABEL[cdc.status] ?? cdc.status}</Badge>
          {currentVersionNumber > 0 && (
            <Badge variant="outline">v{currentVersionNumber}</Badge>
          )}
        </div>
        {canEdit && (
          <CreateVersionDialog
            cdcId={cdc.id}
            onBeforeCreate={flushPendingSaves}
            onCreated={handleVersionCreated}
          />
        )}
      </div>

      <div
        role="tablist"
        aria-label="Vues du cahier des charges"
        className="flex items-center gap-2 border-b"
      >
        <button
          role="tab"
          type="button"
          id="cdc-tab-editor"
          aria-selected={activeTab === "editor"}
          aria-controls="cdc-panel-editor"
          onClick={() => setActiveTab("editor")}
          className={
            "border-b-2 px-3 py-2 text-sm font-medium transition-colors " +
            (activeTab === "editor"
              ? "border-primary text-foreground"
              : "text-muted-foreground hover:text-foreground border-transparent")
          }
        >
          {TEXT.tabEditor}
        </button>
        <button
          role="tab"
          type="button"
          id="cdc-tab-versions"
          aria-selected={activeTab === "versions"}
          aria-controls="cdc-panel-versions"
          onClick={() => setActiveTab("versions")}
          className={
            "flex items-center gap-2 border-b-2 px-3 py-2 text-sm font-medium transition-colors " +
            (activeTab === "versions"
              ? "border-primary text-foreground"
              : "text-muted-foreground hover:text-foreground border-transparent")
          }
        >
          <span>{TEXT.tabVersions}</span>
          {currentVersionNumber > 0 && (
            <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-xs">
              {currentVersionNumber}
            </span>
          )}
        </button>
      </div>

      <div
        role="tabpanel"
        id="cdc-panel-editor"
        aria-labelledby="cdc-tab-editor"
        className={activeTab === "editor" ? "grid gap-6 lg:grid-cols-[260px_1fr]" : "hidden"}
      >
        <nav aria-label={TEXT.sections} className="flex flex-col gap-1">
          {cdc.template.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setActiveKey(s.key)}
              aria-current={s.key === activeKey ? "true" : undefined}
              className={
                "flex items-center justify-between rounded-md px-3 py-2 text-left text-sm transition-colors " +
                (s.key === activeKey
                  ? "bg-accent text-accent-foreground font-medium"
                  : "hover:bg-muted")
              }
            >
              <span>{s.label}</span>
              {!!drafts[s.key]?.trim() && (
                <span aria-hidden className="bg-primary size-2 rounded-full" />
              )}
            </button>
          ))}
        </nav>

        <section className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">{activeLabel}</h2>
            <p
              role="status"
              className={
                "text-sm " + (saveState === "error" ? "text-destructive" : "text-muted-foreground")
              }
            >
              {message}
            </p>
          </div>
          <textarea
            value={drafts[activeKey] ?? ""}
            onChange={(e) => onChange(e.target.value)}
            readOnly={!canEdit}
            placeholder={TEXT.placeholder}
            aria-label={activeLabel}
            className="border-input bg-background placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 min-h-[420px] w-full resize-y rounded-md border px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]"
          />
        </section>
      </div>

      <div
        role="tabpanel"
        id="cdc-panel-versions"
        aria-labelledby="cdc-tab-versions"
        className={activeTab === "versions" ? "block" : "hidden"}
      >
        <CdcVersionsTab cdcId={cdc.id} refreshKey={versionsRefreshKey} />
      </div>
    </div>
  );
}