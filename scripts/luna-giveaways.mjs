import { isClaimableGame } from "./claimable-games.mjs";

// Manual review: the monthly announcement names the downloadable game;
// retain separate official evidence for ownership after Prime cancellation.
export function toLunaCatalogueEntry(offer, checked) {
  if (offer?.provider !== "luna" || !isClaimableGame(offer, checked) ||
      offer.delivery !== "pc-download" || typeof offer.title !== "string" || !offer.title.trim() ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(offer.slug ?? "") || typeof offer.slug !== "string") return null;
  const claim = new URL(offer.url);
  if (!/^\/claims\/?$/.test(claim.pathname) || claim.search || claim.hash) return null;
  let news, proof;
  try { news = new URL(offer.sourceUrl); proof = new URL(offer.retentionSourceUrl); } catch { return null; }
  if (news.origin !== "https://www.amazongamestudios.com" || news.username || news.password ||
      !/^\/fr-fr\/news\/articles\/[a-z0-9-]+\/?$/.test(news.pathname) ||
      !["https://www.amazon.fr", "https://luna.amazon.fr", "https://www.amazongamestudios.com"].includes(proof.origin) ||
      proof.username || proof.password || proof.pathname === "/") return null;
  const start = new Date(offer.startsAt).toISOString();
  const verifiedAt = new Date(checked).toISOString();
  return {
    id: `luna-${offer.slug}-${start.slice(0, 10)}`, title: offer.title.trim(), provider: "luna",
    type: "game", platform: "Amazon Luna (Prime requis)", country: "FR", url: claim.href,
    sourceUrl: news.origin + news.pathname, retentionSourceUrl: proof.href, verified: true, verifiedAt,
    addedDate: verifiedAt.slice(0, 10), promotionStartDate: start, expiryDate: new Date(offer.endsAt).toISOString(),
    description: "Prime requis pour réclamer ce jeu PC sans supplément. Il reste acquis après la fin de Prime.",
    originalPrice: new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(offer.regularPriceCents / 100),
  };
}
