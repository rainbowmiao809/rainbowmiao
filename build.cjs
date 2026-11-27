const { cpSync, mkdirSync } = require("node:fs");
mkdirSync("dist", { recursive: true });
for (const name of ["index.html", "abyss", "assets"]) {
  cpSync(name, "dist/" + name, { recursive: true });
}
