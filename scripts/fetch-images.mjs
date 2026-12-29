// Downloads the images referenced by *.asset.json into public/, so this app serves them itself.
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const ORIGIN =
  process.env.ASSET_ORIGIN ??
  "https://id-preview--fa638e48-dffe-4b12-9dde-cc638909ed1f.lovable.app";

const files = (await readdir("src/assets", { recursive: true })).filter((f) =>
  f.endsWith(".asset.json"),
);
let failed = 0;
for (let i = 0; i < files.length; i += 8) {
  await Promise.all(
    files.slice(i, i + 8).map(async (file) => {
      const { url } = JSON.parse(await readFile(join("src/assets", file), "utf8"));
      const target = join("public", url);
      if (existsSync(target)) return;
      try {
        const res = await fetch(ORIGIN + url, { signal: AbortSignal.timeout(20_000) });
        if (!res.ok || !res.headers.get("content-type")?.startsWith("image/")) throw new Error();
        await mkdir(dirname(target), { recursive: true });
        await writeFile(target, Buffer.from(await res.arrayBuffer()));
      } catch {
        failed++;
      }
    }),
  );
}
console.log(
  failed
    ? `WARNING: ${failed} of ${files.length} images could not be downloaded from ${ORIGIN}`
    : `All ${files.length} images are in public/.`,
);
