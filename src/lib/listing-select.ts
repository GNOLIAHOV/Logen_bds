export const PUBLIC_LISTING_SELECT = {
  id: true,
  slug: true,
  code: true,
  title: true,
  transactionType: true,
  propertyType: true,
  region: true,
  district: true,
  address: true,
  priceMillion: true,
  areaSqm: true,
  bedrooms: true,
  bathrooms: true,
  orientation: true,
  legalStatus: true,
  description: true,
  imagesJson: true,
  status: true,
  source: true,
  featured: true,
  projectId: true,
  publishedAt: true,
  createdAt: true,
  updatedAt: true,
} as const;

export const PUBLIC_DETAIL_STATUSES = ["PUBLISHED", "SOLD", "RENTED"] as const;
export const PUBLIC_CATALOG_STATUSES = ["PUBLISHED"] as const;

export function isPublicDetailVisible(status: string): boolean {
  return (PUBLIC_DETAIL_STATUSES as readonly string[]).includes(status);
}

export function isPublicCatalogActive(status: string): boolean {
  return (PUBLIC_CATALOG_STATUSES as readonly string[]).includes(status);
}
