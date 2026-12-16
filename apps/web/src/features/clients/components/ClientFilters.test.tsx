import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ClientFilters } from "./ClientFilters";
import type { ListClientsQuery } from "../types";

const baseQuery: ListClientsQuery = { page: 1, limit: 10 };

function setup(overrides: { query?: ListClientsQuery; hasFilters?: boolean } = {}) {
  const onQueryChange = vi.fn();
  const onResetQuery = vi.fn();

  render(
    <ClientFilters
      query={overrides.query ?? baseQuery}
      onQueryChange={onQueryChange}
      hasFilters={overrides.hasFilters ?? false}
      onResetQuery={onResetQuery}
    />,
  );

  return { onQueryChange, onResetQuery };
}

describe("ClientFilters", () => {
  it("debounces search updates", async () => {
    const { onQueryChange } = setup();
    const input = screen.getByPlaceholderText("Rechercher par nom, secteur, email...");

    fireEvent.change(input, { target: { value: "acme" } });
    expect(onQueryChange).not.toHaveBeenCalled();

    await waitFor(() => expect(onQueryChange).toHaveBeenCalledWith({ search: "acme" }));
  });

  it("clears the search filter when the input becomes empty", async () => {
    const { onQueryChange } = setup();
    const input = screen.getByPlaceholderText("Rechercher par nom, secteur, email...");

    fireEvent.change(input, { target: { value: "acme" } });
    await waitFor(() => expect(onQueryChange).toHaveBeenCalledWith({ search: "acme" }));

    onQueryChange.mockClear();
    fireEvent.change(input, { target: { value: "" } });
    await waitFor(() => expect(onQueryChange).toHaveBeenCalledWith({ search: undefined }));
  });

  it('renders the "all statuses" sentinel when no status filter is active', () => {
    setup();

    const [lifecycleSelect, commercialSelect] = screen.getAllByRole("combobox");
    expect(lifecycleSelect).toHaveTextContent("Tous les statuts");
    expect(commercialSelect).toHaveTextContent("Tous les statuts commerciaux");
  });

  it("resets every filter through the clear button", () => {
    const { onResetQuery } = setup({
      query: { ...baseQuery, search: "acme" },
      hasFilters: true,
    });

    fireEvent.click(screen.getByRole("button", { name: "Effacer les filtres" }));

    expect(onResetQuery).toHaveBeenCalledTimes(1);
    expect(screen.getByPlaceholderText("Rechercher par nom, secteur, email...")).toHaveValue("");
  });
});
