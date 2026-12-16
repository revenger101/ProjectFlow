import { describe, expect, it } from "vitest";
import { areQueriesEqual, parseClientsQuery, serializeClientsQuery } from "./queryParams";

describe("parseClientsQuery", () => {
  it("applies defaults for an empty query string", () => {
    expect(parseClientsQuery(new URLSearchParams())).toEqual({
      page: 1,
      limit: 10,
      search: undefined,
      status: undefined,
      commercialStatus: undefined,
    });
  });

  it("parses valid filters", () => {
    const query = parseClientsQuery(
      new URLSearchParams("search=acme&status=ARCHIVED&commercialStatus=PROSPECT&page=2&limit=25"),
    );

    expect(query).toEqual({
      page: 2,
      limit: 25,
      search: "acme",
      status: "ARCHIVED",
      commercialStatus: "PROSPECT",
    });
  });

  it("ignores invalid values", () => {
    const query = parseClientsQuery(
      new URLSearchParams("page=0&limit=abc&status=NOPE&commercialStatus=WRONG&search=%20%20"),
    );

    expect(query).toEqual({
      page: 1,
      limit: 10,
      search: undefined,
      status: undefined,
      commercialStatus: undefined,
    });
  });

  it("caps the limit at 100", () => {
    expect(parseClientsQuery(new URLSearchParams("limit=500")).limit).toBe(100);
  });
});

describe("serializeClientsQuery", () => {
  it("omits default pagination", () => {
    expect(serializeClientsQuery({ page: 1, limit: 10 })).toBe("");
  });

  it("serializes filters in a stable order", () => {
    expect(
      serializeClientsQuery({
        search: "acme",
        status: "ARCHIVED",
        commercialStatus: "PROSPECT",
        page: 2,
        limit: 25,
      }),
    ).toBe("search=acme&status=ARCHIVED&commercialStatus=PROSPECT&page=2&limit=25");
  });

  it("trims the search term", () => {
    expect(serializeClientsQuery({ search: "  acme  " })).toBe("search=acme");
  });
});

describe("areQueriesEqual", () => {
  it("treats defaults and undefined as equal", () => {
    expect(
      areQueriesEqual(
        {},
        {
          page: 1,
          limit: 10,
          search: undefined,
          status: undefined,
          commercialStatus: undefined,
        },
      ),
    ).toBe(true);
  });

  it("detects differences", () => {
    expect(areQueriesEqual({ status: "ACTIVE" }, { status: "ARCHIVED" })).toBe(false);
    expect(areQueriesEqual({ search: "acme" }, { search: "acme " })).toBe(true);
  });
});
