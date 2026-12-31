// Starts the dev server in this process, runs frames.mjs against it, and closes the server: nothing is left running.
//   python -P <global>/heavy.py node scripts/guide/tricks/serve-frames.mjs <outDir> [names] [slug]
import { createServer } from "vite";
import { spawn } from "node:child_process";

const [, , out = "D:/scratch/relish-sprite-tricks/shots", names = "", slug = "first-time-cook"] = process.argv;
const port = 4791 + Math.floor(Math.random() * 40);
const server = await createServer({ server: { port, strictPort: true, host: "127.0.0.1" }, logLevel: "error", clearScreen: false });
await server.listen();
let code = 1;
try {
  // warm the article route once so the first measured play is not a cold compile
  await fetch(`http://127.0.0.1:${port}/articles/${slug}`).catch(() => {});
  code = await new Promise((res) => {
    const p = spawn(process.execPath, [process.env.TRICKS_SCRIPT || "scripts/guide/tricks/frames.mjs", `http://127.0.0.1:${port}`, out, names, slug], { stdio: "inherit" });
    p.on("exit", (c) => res(c ?? 1));
  });
} finally {
  await server.close();
}
process.exit(code);
