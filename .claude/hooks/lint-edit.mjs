// Runs the lint on the file an agent just edited, so a design-system mistake shows up at once, with its fix.
// Claude Code calls this after Edit or Write. Exit code 2 sends the lint output back to the agent.
import { execFileSync } from "node:child_process";
import { relative } from "node:path";

let input = "";
for await (const chunk of process.stdin) input += chunk;
const file = JSON.parse(input || "{}").tool_input?.file_path;
const root = process.cwd();
if (!file || !/\.(ts|tsx|mjs|mts)$/.test(file) || relative(root, file).startsWith("..")) process.exit(0);

try {
  execFileSync("pnpm", ["exec", "oxlint", file], { cwd: root, stdio: "pipe" });
} catch (error) {
  process.stderr.write(`pnpm lint failed on ${relative(root, file)}. Fix each error as its message says:\n${error.stdout}${error.stderr}`);
  process.exit(2);
}
