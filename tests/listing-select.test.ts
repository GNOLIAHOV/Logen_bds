import { describe, it, expect } from "vitest";
import {
  PUBLIC_LISTING_SELECT,
  isPublicDetailVisible,
  isPublicCatalogActive,
} from "@/lib/listing-select";

describe("PUBLIC_LISTING_SELECT", () => {
  it("never selects owner private contact, doc images, or moderationNote", () => {
    const keys = Object.keys(PUBLIC_LISTING_SELECT);
    expect(keys).not.toContain("privateDocImagesJson");
    expect(keys).not.toContain("ownerName");
    expect(keys).not.toContain("ownerPhone");
    expect(keys).not.toContain("ownerEmail");
    expect(keys).not.toContain("moderationNote");
    expect(keys).toContain("slug");
    expect(keys).toContain("priceMillion");
    expect(keys).toContain("legalStatus");
  });
});

describe("Listing visibility helpers", () => {
  it("shows PUBLISHED, SOLD, RENTED on direct detail URL but only PUBLISHED in catalog", () => {
    expect(isPublicCatalogActive("PUBLISHED")).toBe(true);
    expect(isPublicCatalogActive("SOLD")).toBe(false);
    expect(isPublicCatalogActive("PENDING")).toBe(false);

    expect(isPublicDetailVisible("PUBLISHED")).toBe(true);
    expect(isPublicDetailVisible("SOLD")).toBe(true);
    expect(isPublicDetailVisible("RENTED")).toBe(true);
    expect(isPublicDetailVisible("PENDING")).toBe(false);
    expect(isPublicDetailVisible("NEEDS_INFO")).toBe(false);
    expect(isPublicDetailVisible("REJECTED")).toBe(false);
    expect(isPublicDetailVisible("DRAFT")).toBe(false);
    expect(isPublicDetailVisible("HIDDEN")).toBe(false);
  });
});
