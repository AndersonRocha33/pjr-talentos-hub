import { readFileSync } from "node:fs";
const { packages } = JSON.parse(readFileSync("package-lock.json", "utf8"));
const versions = Object.create(null);
for (const [path, info] of Object.entries(packages)) {
  if (!path) continue;
  if (!info.inBundle && !info.resolved?.startsWith("https://registry.npmjs.org/"))
    throw Error("Revise a origem da dependência " + path);
  const name = info.name ?? path.split("node_modules/").pop();
  const list = (versions[name] ??= []);
  if (!list.includes(info.version)) list.push(info.version);
}
const res = await fetch("https://registry.npmjs.org/-/npm/v1/security/advisories/bulk", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(versions),
  signal: AbortSignal.timeout(45000),
});
if (!res.ok) throw Error("Registro indisponível " + res.status);
const advisories = await res.json();
console.log(Object.keys(versions).length, "pacotes consultados");
for (const [name, issues] of Object.entries(advisories)) {
  const levels = new Set(issues.map((issue) => issue.severity));
  console.log(name, versions[name].join(", "), [...levels].join(", "));
  if (levels.has("critical")) process.exitCode = 1;
}
