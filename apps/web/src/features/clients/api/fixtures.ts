/**
 * Fixture data for client development.
 * Remove this file when connecting to the real API.
 */

import type { Client, ClientSummary, ClientsResponse, ListClientsQuery } from "../types";

const now = new Date().toISOString();

const mockClients: Client[] = [
  {
    id: "c1",
    name: "Acme Corporation",
    type: "ENTREPRISE",
    sector: "Technologie",
    address: "123 Rue de la Paix, 75001 Paris",
    phone: "+33 1 23 45 67 89",
    email: "contact@acme.com",
    mainContactId: "ct1",
    internalNotes: "Client historique, gros volume",
    commercialStatus: "CLIENT_ACTIF",
    status: "ACTIVE",
    createdAt: "2026-01-15T10:00:00Z",
    updatedAt: "2026-06-20T14:30:00Z",
  },
  {
    id: "c2",
    name: "TechStart SAS",
    type: "STARTUP",
    sector: "FinTech",
    address: "10 Boulevard Haussmann, 75009 Paris",
    phone: "+33 1 98 76 54 32",
    email: "hello@techstart.io",
    mainContactId: "ct2",
    internalNotes: "Forte croissance, contrat 3 ans",
    commercialStatus: "CLIENT_ACTIF",
    status: "ACTIVE",
    createdAt: "2026-03-22T09:15:00Z",
    updatedAt: "2026-08-10T11:00:00Z",
  },
  {
    id: "c3",
    name: "Association Les Amis",
    type: "ASSOCIATION",
    sector: "Social",
    address: "5 Rue des Écoles, 69001 Lyon",
    phone: "+33 4 11 22 33 44",
    email: "contact@lesamis.org",
    mainContactId: "ct3",
    internalNotes: "Association loi 1901",
    commercialStatus: "PROSPECT",
    status: "ACTIVE",
    createdAt: "2026-05-10T14:20:00Z",
    updatedAt: now,
  },
  {
    id: "c4",
    name: "Université Paris-Saclay",
    type: "INSTITUTION",
    sector: "Éducation",
    address: "91190 Gif-sur-Yvette",
    phone: "+33 1 69 85 40 00",
    email: "direction@universite-paris-saclay.fr",
    mainContactId: "ct4",
    internalNotes: "Marché public, processus long",
    commercialStatus: "EN_NEGOCIATION",
    status: "ACTIVE",
    createdAt: "2026-07-01T16:45:00Z",
    updatedAt: now,
  },
  {
    id: "c5",
    name: "Jean Dupont",
    type: "PARTICULIER",
    sector: null,
    address: "42 Avenue Victor Hugo, 75016 Paris",
    phone: "+33 6 12 34 56 78",
    email: "jean.dupont@email.fr",
    mainContactId: null,
    internalNotes: "Client particulier, projet personnel",
    commercialStatus: "CLIENT_ACTIF",
    status: "ACTIVE",
    createdAt: "2026-09-12T10:30:00Z",
    updatedAt: now,
  },
  {
    id: "c6",
    name: "Globex International",
    type: "ENTREPRISE",
    sector: "Industrie",
    address: "Zone Industrielle Nord, 59000 Lille",
    phone: "+33 3 20 11 22 33",
    email: "achats@globex.com",
    mainContactId: "ct5",
    internalNotes: "Ancien client, relation terminée",
    commercialStatus: "INACTIF",
    status: "ARCHIVED",
    createdAt: "2025-11-01T08:00:00Z",
    updatedAt: "2026-04-15T12:00:00Z",
  },
  {
    id: "c7",
    name: "Innovatech Solutions",
    type: "STARTUP",
    sector: "IA / Machine Learning",
    address: "Station F, 5 Parvis Alan Turing, 75013 Paris",
    phone: "+33 1 40 79 40 79",
    email: "team@innovatech.ai",
    mainContactId: "ct6",
    internalNotes: "Incubée à Station F, levée de fonds récente",
    commercialStatus: "PROSPECT",
    status: "ARCHIVED",
    createdAt: "2026-02-14T11:00:00Z",
    updatedAt: "2026-10-01T09:00:00Z",
  },
  {
    id: "c8",
    name: "Cabinet Martin & Associés",
    type: "ENTREPRISE",
    sector: "Conseil / Audit",
    address: "15 Place de la Bourse, 33000 Bordeaux",
    phone: "+33 5 56 12 34 56",
    email: "contact@martin-associes.fr",
    mainContactId: "ct7",
    internalNotes: "Cabinet d'expertise comptable",
    commercialStatus: "CLIENT_ACTIF",
    status: "ACTIVE",
    createdAt: "2026-04-20T13:15:00Z",
    updatedAt: now,
  },
  {
    id: "c9",
    name: "GreenEnergy Coop",
    type: "ASSOCIATION",
    sector: "Énergies renouvelables",
    address: "8 Rue de la Transition, 44000 Nantes",
    phone: "+33 2 40 11 22 33",
    email: "energie@greencoop.fr",
    mainContactId: "ct8",
    internalNotes: "SCIC, projet éolien",
    commercialStatus: "EN_NEGOCIATION",
    status: "ACTIVE",
    createdAt: "2026-08-05T10:45:00Z",
    updatedAt: now,
  },
  {
    id: "c10",
    name: "Marie Lefebvre",
    type: "PARTICULIER",
    sector: null,
    address: "27 Rue des Artistes, 31000 Toulouse",
    phone: "+33 7 89 01 23 45",
    email: "marie.lefebvre@mail.com",
    mainContactId: null,
    internalNotes: "Freelance design, petit projet",
    commercialStatus: "PROSPECT",
    status: "ARCHIVED",
    createdAt: "2026-06-30T15:20:00Z",
    updatedAt: "2026-11-10T10:00:00Z",
  },
  {
    id: "c11",
    name: "DataFlow Systems",
    type: "ENTREPRISE",
    sector: "Big Data",
    address: "Parc Technologique, 38240 Meylan",
    phone: "+33 4 76 12 34 56",
    email: "sales@dataflow.io",
    mainContactId: "ct9",
    internalNotes: "Spécialiste traitement temps réel",
    commercialStatus: "CLIENT_ACTIF",
    status: "ACTIVE",
    createdAt: "2026-10-12T09:30:00Z",
    updatedAt: now,
  },
  {
    id: "c12",
    name: "Municipalité de Grenoble",
    type: "INSTITUTION",
    sector: "Administration publique",
    address: "Place de la Mairie, 38000 Grenoble",
    phone: "+33 4 76 00 11 22",
    email: "mairie@grenoble.fr",
    mainContactId: "ct10",
    internalNotes: "Marché public smart city",
    commercialStatus: "EN_NEGOCIATION",
    status: "ACTIVE",
    createdAt: "2026-11-01T14:00:00Z",
    updatedAt: now,
  },
];

function toSummary(client: Client): ClientSummary {
  return {
    id: client.id,
    name: client.name,
    type: client.type,
    sector: client.sector,
    commercialStatus: client.commercialStatus,
    status: client.status,
    mainContactName: client.mainContactId ? `Contact ${client.mainContactId}` : null,
  };
}

let fixtureClients = [...mockClients];

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function listClients(query: ListClientsQuery = {}): Promise<ClientsResponse> {
  await delay(300); // simulate network latency

  const requestedPage = Math.max(1, query.page ?? 1);
  const limit = Math.min(100, Math.max(1, query.limit ?? 10));

  let filtered = fixtureClients;

  if (query.search) {
    const searchLower = query.search.toLowerCase();
    filtered = filtered.filter(
      (c) =>
        c.name.toLowerCase().includes(searchLower) ||
        c.sector?.toLowerCase().includes(searchLower) ||
        c.email?.toLowerCase().includes(searchLower),
    );
  }

  if (query.status) {
    filtered = filtered.filter((c) => c.status === query.status);
  }

  if (query.commercialStatus) {
    filtered = filtered.filter((c) => c.commercialStatus === query.commercialStatus);
  }

  // deterministic ordering: status ACTIVE first, then by name
  filtered.sort((a, b) => {
    if (a.status !== b.status) {
      return a.status === "ACTIVE" ? -1 : 1;
    }
    return a.name.localeCompare(b.name);
  });

  const total = filtered.length;
  // An empty result still reports one (empty) page so pagination math stays valid.
  const totalPages = Math.max(1, Math.ceil(total / limit));
  // Clamp out-of-range pages (e.g. after archiving the last item on the final page).
  const page = Math.min(requestedPage, totalPages);
  const start = (page - 1) * limit;
  const data = filtered.slice(start, start + limit).map(toSummary);

  return {
    data,
    meta: { page, limit, total, totalPages },
  };
}

export async function getClient(id: string): Promise<Client | null> {
  await delay(200);
  return fixtureClients.find((c) => c.id === id) ?? null;
}

export async function updateClient(id: string, data: Partial<Client>): Promise<Client> {
  await delay(300);
  const index = fixtureClients.findIndex((c) => c.id === id);
  if (index === -1) throw new Error("Client not found");
  fixtureClients[index] = { ...fixtureClients[index], ...data, updatedAt: new Date().toISOString() };
  return fixtureClients[index];
}

export async function archiveClient(id: string): Promise<Client> {
  await delay(300);
  const index = fixtureClients.findIndex((c) => c.id === id);
  if (index === -1) throw new Error("Client not found");
  fixtureClients[index] = { ...fixtureClients[index], status: "ARCHIVED", updatedAt: new Date().toISOString() };
  return fixtureClients[index];
}

export async function restoreClient(id: string): Promise<Client> {
  await delay(300);
  const index = fixtureClients.findIndex((c) => c.id === id);
  if (index === -1) throw new Error("Client not found");
  fixtureClients[index] = { ...fixtureClients[index], status: "ACTIVE", updatedAt: new Date().toISOString() };
  return fixtureClients[index];
}

// Helper for tests to reset fixtures
export function __resetFixtures() {
  fixtureClients = [...mockClients];
}
