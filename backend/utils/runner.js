import { runWithJudge0 } from "./judge0.js";
import { runLocal } from "./localRunner.js";

export async function runCode({ fileName, code, stdin }) {
  const ext = String(fileName).split(".").pop().toLowerCase();
  try {
    if ((process.env.RUN_MODE || "judge0") === "local") {
      return await runLocal({ ext, code, stdin });
    }
    return await runWithJudge0({ ext, code, stdin });
  } catch (err) {
    return {
      ok: false,
      stdout: "",
      stderr: err.message,
      status: "Error",
      time: null,
    };
  }
}
