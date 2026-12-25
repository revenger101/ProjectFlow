"use client";

import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { fetchCdcVersion, fetchCdcVersions } from "../api";
import type { CdcAuthor, CdcVersionDetail, CdcVersionSummary } from "../types";

const TEXT = {
  loadError: "Impossible de charger l'historique des versions.",
  detailError: "Impossible de charger cette version.",
  empty: "Aucune version enregistrée pour le moment.",
  colVersion: "Version",
  colAuthor: "Auteur",
  colDate: "Date",
  colComment: "Commentaire",
  colAction: "Action",
  currentBadge: "Actuelle",
  readOnlyBadge: "Lecture seule",
  view: "Consulter",
  back: "Retour à l'historique",
  sections: "Sections",
  emptySection: "Section vide.",
  noComment: "—",
} as const;

function formatAuthor(author: CdcAuthor): string {
  const fullName = `${author.firstName} ${author.lastName}`.trim();
  return fullName || author.email;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("fr-FR");
}

type ListState =
  | { kind: "loading" }
  | { kind: "error" }
  | { kind: "ready"; versions: CdcVersionSummary[] };

type DetailState =
  | { kind: "closed" }
  | { kind: "loading" }
  | { kind: "error" }
  | { kind: "ready"; version: CdcVersionDetail };

export function CdcVersionsTab({
  cdcId,
  refreshKey,
}: {
  cdcId: string;
  refreshKey: number;
}) {
  const [listState, setListState] = useState<ListState>({ kind: "loading" });
  const [detailState, setDetailState] = useState<DetailState>({ kind: "closed" });

  useEffect(() => {
    let cancelled = false;
    fetchCdcVersions(cdcId)
      .then((versions) => {
        if (!cancelled) setListState({ kind: "ready", versions });
      })
      .catch(() => {
        if (!cancelled) setListState({ kind: "error" });
      });
    return () => {
      cancelled = true;
    };
  }, [cdcId, refreshKey]);

  async function openVersion(versionId: string) {
    setDetailState({ kind: "loading" });
    try {
      const version = await fetchCdcVersion(versionId);
      setDetailState({ kind: "ready", version });
    } catch {
      setDetailState({ kind: "error" });
    }
  }

  if (detailState.kind === "loading") {
    return (
      <div className="flex flex-col gap-4">
        <Button
          variant="outline"
          size="sm"
          className="w-fit"
          onClick={() => setDetailState({ kind: "closed" })}
        >
          <ArrowLeft className="size-4" />
          {TEXT.back}
        </Button>
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  if (detailState.kind === "error") {
    return (
      <div className="flex flex-col gap-4">
        <Button
          variant="outline"
          size="sm"
          className="w-fit"
          onClick={() => setDetailState({ kind: "closed" })}
        >
          <ArrowLeft className="size-4" />
          {TEXT.back}
        </Button>
        <p role="alert" className="text-destructive text-sm">
          {TEXT.detailError}
        </p>
      </div>
    );
  }

  if (detailState.kind === "ready") {
    return (
      <CdcVersionViewer
        version={detailState.version}
        onBack={() => setDetailState({ kind: "closed" })}
      />
    );
  }

  if (listState.kind === "loading") {
    return <Skeleton className="h-48 w-full" />;
  }

  if (listState.kind === "error") {
    return (
      <p role="alert" className="text-destructive text-sm">
        {TEXT.loadError}
      </p>
    );
  }

  if (listState.versions.length === 0) {
    return (
      <div className="text-muted-foreground rounded-xl border p-6 text-center text-sm">
        {TEXT.empty}
      </div>
    );
  }

  return (
    <div className="rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{TEXT.colVersion}</TableHead>
            <TableHead>{TEXT.colAuthor}</TableHead>
            <TableHead>{TEXT.colDate}</TableHead>
            <TableHead>{TEXT.colComment}</TableHead>
            <TableHead className="text-right">{TEXT.colAction}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {listState.versions.map((version) => (
            <TableRow key={version.id}>
              <TableCell>
                <div className="flex items-center gap-2">
                  <span className="font-medium">v{version.number}</span>
                  {version.isCurrent && <Badge>{TEXT.currentBadge}</Badge>}
                </div>
              </TableCell>
              <TableCell>{formatAuthor(version.author)}</TableCell>
              <TableCell className="text-muted-foreground text-sm">
                {formatDate(version.createdAt)}
              </TableCell>
              <TableCell className="text-muted-foreground max-w-md truncate text-sm">
                {version.comment || TEXT.noComment}
              </TableCell>
              <TableCell className="text-right">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void openVersion(version.id)}
                >
                  {TEXT.view}
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function CdcVersionViewer({
  version,
  onBack,
}: {
  version: CdcVersionDetail;
  onBack: () => void;
}) {
  const [activeKey, setActiveKey] = useState(version.template[0]?.key ?? "");
  const activeLabel =
    version.template.find((s) => s.key === activeKey)?.label ?? "";
  const activeContent = version.sections[activeKey] ?? "";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="outline" size="sm" onClick={onBack}>
          <ArrowLeft className="size-4" />
          {TEXT.back}
        </Button>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">v{version.number}</Badge>
          {version.isCurrent && <Badge>{TEXT.currentBadge}</Badge>}
          <Badge variant="outline">{TEXT.readOnlyBadge}</Badge>
        </div>
      </div>

      <div className="bg-muted/40 flex flex-col gap-1 rounded-lg border p-4 text-sm">
        <p className="text-muted-foreground">
          Créée par{" "}
          <span className="text-foreground font-medium">
            {formatAuthor(version.author)}
          </span>{" "}
          le {formatDate(version.createdAt)}
        </p>
        {version.comment && <p className="text-foreground">{version.comment}</p>}
      </div>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <nav aria-label={TEXT.sections} className="flex flex-col gap-1">
          {version.template.map((s) => (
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
              {!!version.sections[s.key]?.trim() && (
                <span aria-hidden className="bg-primary size-2 rounded-full" />
              )}
            </button>
          ))}
        </nav>

        <section className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">{activeLabel}</h2>
            <span className="text-muted-foreground text-sm">
              {TEXT.readOnlyBadge}
            </span>
          </div>
          <div
            aria-readonly="true"
            className="border-input bg-muted/20 min-h-[420px] w-full whitespace-pre-wrap rounded-md border px-3 py-2 text-sm shadow-xs"
          >
            {activeContent.trim() ? (
              activeContent
            ) : (
              <span className="text-muted-foreground italic">
                {TEXT.emptySection}
              </span>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
