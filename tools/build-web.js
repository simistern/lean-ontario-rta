import { build } from "esbuild";
import { cp, mkdir, rm } from "node:fs/promises";

const prod = process.env.VERCEL_ENV === "production";
await rm("dist", { recursive: true, force: true });
await mkdir("dist");
for (const file of ["index.html", "styles.css", "fonts", "data", "home.svg", "street.svg"]) {
  await cp("web/" + file, "dist/" + file, { recursive: true });
}
await build({
  entryPoints: [prod ? "tools/production.js" : "web/app.js"],
  bundle: true, format: "esm", minify: true, target: "es2020", outfile: "dist/app.js",
  define: { "import.meta.env": JSON.stringify({ production: prod }) },
});
