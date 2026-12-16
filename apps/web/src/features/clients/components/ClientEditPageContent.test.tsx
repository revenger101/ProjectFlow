import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import type { Client } from "../types";
import { ClientEditPageContent } from "./ClientEditPageContent";

const { getClientMock, updateClientMock, toastSuccessMock, toastErrorMock, pushMock, refreshMock } = vi.hoisted(() => ({
  getClientMock: vi.fn(),
  updateClientMock: vi.fn(),
  toastSuccessMock: vi.fn(),
  toastErrorMock: vi.fn(),
  pushMock: vi.fn(),
  refreshMock: vi.fn(),
}));

vi.mock("../api", () => ({
  getClient: getClientMock,
  updateClient: updateClientMock,
  archiveClient: vi.fn(),
  restoreClient: vi.fn(),
}));

vi.mock("sonner", () => ({
  toast: { success: toastSuccessMock, error: toastErrorMock },
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock, refresh: refreshMock }),
}));

vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: ReactNode } & Record<string, unknown>) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const existingClient: Client = {
  id: "c1",
  name: "Acme",
  type: "ENTREPRISE",
  sector: "Technologie",
  address: "1 rue de la Paix",
  phone: "+33 1 23 45 67 89",
  email: "contact@acme.com",
  mainContactId: null,
  internalNotes: "",
  commercialStatus: "CLIENT_ACTIF",
  status: "ACTIVE",
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
};

async function renderPage() {
  render(<ClientEditPageContent params={Promise.resolve({ id: "c1" })} />);
  return screen.findByLabelText("Nom / Raison sociale *");
}

beforeEach(() => {
  vi.clearAllMocks();
  getClientMock.mockResolvedValue(existingClient);
});

describe("ClientEditPageContent", () => {
  it("syncs the header and form with the updated client after a successful save", async () => {
    updateClientMock.mockResolvedValue({ ...existingClient, name: "Acme Corp" });

    const nameInput = await renderPage();
    fireEvent.change(nameInput, { target: { value: "Acme Corp" } });
    fireEvent.click(screen.getByRole("button", { name: /Enregistrer/ }));

    await waitFor(() =>
      expect(updateClientMock).toHaveBeenCalledWith("c1", expect.objectContaining({ name: "Acme Corp" })),
    );
    expect(await screen.findByText("Acme Corp • Actif")).toBeInTheDocument();
    expect(nameInput).toHaveValue("Acme Corp");
    expect(toastSuccessMock).toHaveBeenCalledWith("Client modifié avec succès");
  });

  it("rejects saving when both email and phone are empty", async () => {
    await renderPage();

    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "" } });
    fireEvent.change(screen.getByLabelText("Téléphone"), { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: /Enregistrer/ }));

    expect(toastErrorMock).toHaveBeenCalledWith("Au moins un email ou un téléphone est requis");
    expect(updateClientMock).not.toHaveBeenCalled();
    expect(toastSuccessMock).not.toHaveBeenCalled();
  });

  it("allows saving with an email only", async () => {
    updateClientMock.mockResolvedValue({ ...existingClient, phone: null });

    await renderPage();
    fireEvent.change(screen.getByLabelText("Téléphone"), { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: /Enregistrer/ }));

    await waitFor(() => expect(updateClientMock).toHaveBeenCalledTimes(1));
    expect(toastSuccessMock).toHaveBeenCalledWith("Client modifié avec succès");
  });
});
