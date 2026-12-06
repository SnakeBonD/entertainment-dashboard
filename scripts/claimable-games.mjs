// Provider adapters must affirm these facts from official evidence.
// In particular, a zero price alone proves neither ownership nor eligibility.
const shops = new Map([
  ["gog", "www.gog.com"],
  ["steam", "store.steampowered.com"],
  ["luna", "luna.amazon.fr"],
]);

export function isClaimableGame(offer, now = Date.now()) {
  const host = shops.get(offer?.provider);
  if (!host) return false;
  let url;
  try { url = new URL(offer.url); } catch { return false; }
  if (url.origin !== `https://${host}` || url.username || url.password) return false;

  const start = Date.parse(offer.startsAt);
  const end = Date.parse(offer.endsAt);
  return offer.kind === "full-game" && offer.freeToPlay === false &&
    offer.country === "FR" && offer.currency === "EUR" &&
    Number.isSafeInteger(offer.regularPriceCents) && offer.regularPriceCents > 0 &&
    offer.claimPriceCents === 0 && offer.permanentLicense === true &&
    (offer.provider === "luna"
      ? offer.subscription === "prime" && offer.keptAfterSubscription === true
      : offer.subscription === "none") &&
    start <= now && now < end;
}
