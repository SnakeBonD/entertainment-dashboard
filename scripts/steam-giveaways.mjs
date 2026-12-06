import { isClaimableGame } from "./claimable-games.mjs";

export function toSteamCatalogueEntry(offer, checked) {
  if (offer?.provider !== "steam" || offer.promotion !== "free-to-keep" ||
      !isClaimableGame(offer, checked) || typeof offer.title !== "string" || !offer.title.trim()) return null;
  const product = new URL(offer.url);
  const app = /^\/app\/([1-9]\d*)(?:\/[\w-]*)?\/?$/.exec(product.pathname)?.[1];
  let source;
  try { source = new URL(offer.sourceUrl); } catch { return null; }
  const news = /^\/news\/app\/(\d+)\/view\/\d+\/?$/.exec(source.pathname);
  if (!app || news?.[1] !== app || source.origin !== product.origin || source.username || source.password) return null;
  const start = new Date(offer.startsAt).toISOString();
  const verifiedAt = new Date(checked).toISOString();
  return {
    id: `steam-${app}-${start.slice(0, 10)}`, title: offer.title.trim(), provider: "steam",
    type: "game", platform: "Steam", country: "FR", url: product.origin + "/app/" + app + "/",
    sourceUrl: source.origin + source.pathname, verified: true, verifiedAt,
    addedDate: verifiedAt.slice(0, 10), promotionStartDate: start, expiryDate: new Date(offer.endsAt).toISOString(),
    description: "À ajouter gratuitement à la bibliothèque Steam avant la fin de l’offre, puis à garder.",
    originalPrice: new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(offer.regularPriceCents / 100),
  };
}
