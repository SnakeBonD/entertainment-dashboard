import assert from "node:assert/strict";
import { isClaimableGame } from "./claimable-games.mjs";
import { toGogCatalogueEntry } from "./gog-giveaways.mjs";
import { toSteamCatalogueEntry } from "./steam-giveaways.mjs";
import { toLunaCatalogueEntry } from "./luna-giveaways.mjs";
import { withReviewedGog } from "./prepare-gog.mjs";

const now = Date.parse("2026-12-06T12:00:00Z");
const gog = {
  provider: "gog", url: "https://www.gog.com/en/game/example",
  kind: "full-game", freeToPlay: false, country: "FR", currency: "EUR",
  regularPriceCents: 999, claimPriceCents: 0, permanentLicense: true,
  subscription: "none", startsAt: "2026-12-05T12:00:00Z",
  endsAt: "2026-12-07T12:00:00Z",
};
assert.equal(isClaimableGame(gog, now), true);
const reviewed = { ...gog, title: "Exemple", sourceUrl: "https://www.gog.com/pressroom/example/" };
const record = { ...reviewed, verifiedAt: new Date(now).toISOString() };
const prime = { ...record, provider: "luna", url: "https://luna.amazon.fr/claims", delivery: "pc-download",
  slug: "exemple", subscription: "prime", keptAfterSubscription: true,
  sourceUrl: "https://www.amazongamestudios.com/fr-fr/news/articles/exemple",
  retentionSourceUrl: "https://www.amazon.fr/aide-exemple" };
assert.match(withReviewedGog({items: []}, [prime], now, toLunaCatalogueEntry).items[0].platform, /Prime requis/);
for (const change of [{delivery: "cloud"}, {keptAfterSubscription: false}, {retentionSourceUrl: null},
  {freeToPlay: true}, {kind: "demo"}, {url: "https://luna.amazon.fr/play"}]) {
  assert.equal(toLunaCatalogueEntry({...prime, ...change}, now), null);
}
const steam = { ...record, provider: "steam", promotion: "free-to-keep", url: "https://store.steampowered.com/app/123/",
  sourceUrl: "https://store.steampowered.com/news/app/123/view/456" };
assert.equal(withReviewedGog({items: []}, [steam], now, toSteamCatalogueEntry).items[0].platform, "Steam");
for (const change of [{promotion: "free-weekend"}, {kind: "dlc"}, {freeToPlay: true},
  {sourceUrl: "https://store.steampowered.com/news/app/124/view/456"}]) {
  assert.equal(toSteamCatalogueEntry({...steam, ...change}, now), null);
}
const catalogue = { items: [{ id: "existing" }] };
assert.equal(withReviewedGog(catalogue, [record], now).items.length, 2);
assert.deepEqual(withReviewedGog(catalogue, [record], Date.parse(record.endsAt)), catalogue);
assert.throws(() => withReviewedGog(catalogue, [record, record], now));
assert.throws(() => withReviewedGog(catalogue, [reviewed], now));
assert.equal(toGogCatalogueEntry(reviewed, now)?.id, "gog-example-2026-12-05");
assert.equal(toGogCatalogueEntry(reviewed, now)?.expiryDate, "2026-12-07T12:00:00.000Z");
assert.equal(toGogCatalogueEntry({ ...reviewed, sourceUrl: "https://www.gog.com/forum/general/example" }, now), null);
assert.equal(toGogCatalogueEntry({ ...reviewed, url: "https://www.gog.com/en/dlc/example" }, now), null);
assert.equal(toGogCatalogueEntry(reviewed, Date.parse(reviewed.endsAt)), null);
assert.equal(isClaimableGame({ ...gog, provider: "steam", url: "https://store.steampowered.com/app/123/" }, now), true);
for (const change of [
  { kind: "demo" }, { kind: "dlc" }, { freeToPlay: true },
  { regularPriceCents: 0 }, { claimPriceCents: 1 }, { permanentLicense: false },
  { permanentLicense: undefined }, { country: "US" }, { currency: "USD" },
  { endsAt: "2026-12-06T12:00:00Z" }, { endsAt: undefined },
  { startsAt: "2026-12-06T13:00:00Z" }, { url: "https://www.gog.com.example.org/game" },
  { subscription: "prime" },
]) assert.equal(isClaimableGame({ ...gog, ...change }, now), false);

const luna = { ...gog, provider: "luna", url: "https://luna.amazon.fr/", subscription: "prime" };
assert.equal(isClaimableGame(luna, now), false);
assert.equal(isClaimableGame({ ...luna, keptAfterSubscription: true }, now), true);
assert.equal(isClaimableGame({ ...luna, kind: "cloud-access", keptAfterSubscription: true }, now), false);
console.log("Offres de jeux à garder : critères d’admission validés.");
