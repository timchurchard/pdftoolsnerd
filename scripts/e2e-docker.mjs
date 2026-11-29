// Builds the Docker image, starts it, and runs the e2e harness against the running container, so the nginx config and
// its headers (not just dist/) are what gets tested.
//   node scripts/e2e-docker.mjs                  image served at the root
//   node scripts/e2e-docker.mjs --base /pdf-tools  image built with PUBLIC_BASE_PATH=/pdf-tools
import { execFileSync, spawnSync } from "node:child_process";

const baseFlag = process.argv.indexOf("--base");
const base = baseFlag > 0 ? process.argv[baseFlag + 1] : "";
const tag = `pdftoolsnerd:e2e${base ? "-base" : ""}`;
const name = `pdftoolsnerd-e2e-${process.pid}`;
const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"], ...opts })?.trim() ?? "";

console.log(`Building ${tag}${base ? ` with PUBLIC_BASE_PATH=${base}` : ""} ...`);
run("docker", ["build", "-q", "-t", tag, ...(base ? ["--build-arg", `PUBLIC_BASE_PATH=${base}`] : []), "."], { stdio: ["ignore", "inherit", "inherit"] });

// The same restrictions docker-compose.yml uses, so the test runs the image the way it is meant to be run.
run("docker", ["run", "-d", "--rm", "--name", name, "--read-only", "--tmpfs", "/tmp", "--security-opt", "no-new-privileges:true", "--cap-drop", "ALL", "-p", "127.0.0.1::8080", tag]);
let status = 1;
try {
  const port = run("docker", ["port", name, "8080/tcp"]).split(":").pop();
  const url = `http://127.0.0.1:${port}`;
  for (let i = 0; ; i++) {
    try {
      if ((await fetch(`${url}/healthz`)).ok) break;
    } catch {}
    if (i > 50) throw new Error("the container did not become healthy");
    await new Promise((r) => setTimeout(r, 200));
  }
  const user = run("docker", ["exec", name, "id", "-u"]);
  console.log(`Container is up on ${url}, running as uid ${user}`);
  if (user === "0") throw new Error("the container is running as root");
  status = spawnSync("node", ["e2e/run.mjs"], { stdio: "inherit", env: { ...process.env, E2E_BASE_URL: url, E2E_BASE_PATH: base } }).status ?? 1;
} finally {
  try { run("docker", ["stop", "-t", "2", name]); } catch {}
}
process.exit(status);
