import type { Metadata } from "next";
import { Suspense } from "react";
import { CdcEditor } from "@/features/cdc/components/CdcEditor";

// /projects/:id/cdc
// Owner: Louay - T-024 (US-050 Creation du CDC)

export const metadata: Metadata = { title: "Cahier des charges" };

async function CdcContent({ params }: { params: PageProps<"/projects/[id]/cdc">["params"] }) {
  const { id } = await params;
  return <CdcEditor projectId={id} />;
}

export default function ProjectCdcPage({ params }: PageProps<"/projects/[id]/cdc">) {
  return (
    <Suspense fallback={null}>
      <CdcContent params={params} />
    </Suspense>
  );
}