import { spawn } from "child_process";
import fs from "fs/promises";
import os from "os";
import path from "path";

const RUNNERS = {
  js: { cmd: process.execPath },
  py: { cmd: process.platform === "win32" ? "python" : "python3" },
};

// WARNING: not sandboxed. Use only on your own machine for local testing.
export async function runLocal({ ext, code, stdin }) {
  const runner = RUNNERS[ext];
  if (!runner) throw new Error("Local mode can only run .js and .py files");

  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "loomcode-"));
  const file = path.join(dir, `main.${ext}`);
  await fs.writeFile(file, code);
  const started = Date.now();

  try {
    return await new Promise((resolve) => {
      const child = spawn(runner.cmd, [file], { cwd: dir });
      let stdout = "";
      let stderr = "";
      let timedOut = false;

      const timer = setTimeout(() => {
        timedOut = true;
        child.kill();
      }, 5000);

      child.stdout.on("data", (d) => {
        if (stdout.length < 100000) stdout += d;
      });
      child.stderr.on("data", (d) => {
        if (stderr.length < 100000) stderr += d;
      });
      child.on("error", (err) => {
        clearTimeout(timer);
        resolve({
          ok: false,
          stdout,
          stderr: err.message,
          status: "Error",
          time: null,
        });
      });
      child.on("close", (exitCode) => {
        clearTimeout(timer);
        resolve({
          ok: exitCode === 0 && !timedOut,
          stdout,
          stderr: timedOut ? stderr + "\nTime limit exceeded (5s)" : stderr,
          status: timedOut
            ? "Time Limit Exceeded"
            : exitCode === 0
              ? "Accepted"
              : "Runtime Error",
          time: `${((Date.now() - started) / 1000).toFixed(2)}s`,
        });
      });
      child.stdin.on("error", () => {});
      child.stdin.end(stdin || "");
    });
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
}
