import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { toGogCatalogueEntry } from "./gog-giveaways.mjs";
import { toSteamCatalogueEntry } from "./steam-giveaways.mjs";
import { toLunaCatalogueEntry } from "./luna-giveaways.mjs";

// Operate only on the publication copy. Review timestamps never change on rebuild.
export function withReviewedGog(catalogue, reviews, now = Date.now(), convert = toGogCatalogueEntry) {
  const items = [...catalogue.items];
  const ids = new Set(items.map(item => item.id));
  for (const offer of reviews) {
    const checked = Date.parse(offer.verifiedAt);
    const item = Number.isFinite(checked) && checked <= now && convert(offer, checked);
    if (!item || ids.has(item.id)) throw new Error("Offre de jeu invalide ou dupliquée");
    ids.add(item.id);
    if (Date.parse(item.expiryDate) > now) items.push(item);
  }
  return { ...catalogue, items };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const publication = new URL("../_site/data/catalogue.json", import.meta.url);
  const reviews = new URL("../data/reviewed-gog.json", import.meta.url);
  const json = async file => JSON.parse(await readFile(file, "utf8"));
  const now = Date.now();
  const gog = withReviewedGog(await json(publication), await json(reviews), now);
  const steam = withReviewedGog(gog, await json(new URL("../data/reviewed-steam.json", import.meta.url)), now, toSteamCatalogueEntry);
  const result = withReviewedGog(steam, await json(new URL("../data/reviewed-luna.json", import.meta.url)), now, toLunaCatalogueEntry);
  await writeFile(publication, JSON.stringify(result, null, 2) + "\n");
}
