import { isClaimableGame } from "./claimable-games.mjs";

// Convert a manually reviewed official giveaway; never infer a license from a price.
export function toGogCatalogueEntry(offer, now = Date.now()) {
  if (offer?.provider !== "gog" || !isClaimableGame(offer, now)) return null;
  const product = new URL(offer.url);
  const slug = /^\/(?:[a-z]{2}\/)?game\/([a-z0-9_][a-z0-9_-]*)\/?$/.exec(product.pathname)?.[1];
  if (!slug || typeof offer.title !== "string" || !offer.title.trim()) return null;
  let source;
  try { source = new URL(offer.sourceUrl); } catch { return null; }
  if (source.origin !== product.origin || source.username || source.password ||
    !/^\/(?:[a-z]{2}\/)?(?:news|pressroom)\/[^/]+\/?$/.test(source.pathname)) return null;
  const start = new Date(offer.startsAt).toISOString();
  return {
    id: `gog-${slug}-${start.slice(0, 10)}`,
    title: offer.title.trim(), type: "game", platform: "GOG", provider: "gog",
    url: product.origin + product.pathname, sourceUrl: source.origin + source.pathname,
    country: "FR", addedDate: new Date(now).toISOString().slice(0, 10),
    promotionStartDate: start, expiryDate: new Date(offer.endsAt).toISOString(),
    verified: true, verifiedAt: new Date(now).toISOString(),
    description: "Jeu complet à réclamer à 0 € sur GOG avant la fin de l’offre, puis à garder.",
    originalPrice: new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" })
      .format(offer.regularPriceCents / 100),
  };
}
