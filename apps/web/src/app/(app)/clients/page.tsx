import type { Metadata } from "next";
import { Suspense } from "react";
import { ClientsPageContent } from "@/features/clients/components/ClientsPageContent";
import { Skeleton } from "@/components/ui/skeleton";

// /clients
// Owner: Fares – T-015 (US-031 Modification et archivage)

export const metadata: Metadata = { title: "Clients" };

// The list reads its filters from the URL (useSearchParams), so it must sit
// behind a Suspense boundary to keep the rest of the route prerenderable.
function ClientsPageFallback() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-20 w-full" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

export default function ClientsPage() {
  return (
    <Suspense fallback={<ClientsPageFallback />}>
      <ClientsPageContent />
    </Suspense>
  );
}
