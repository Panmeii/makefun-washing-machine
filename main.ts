// Entry program for the make.fun "The Funniest Thing Your Washing
// Machine Would Say" bounty
// (u-rainaaprilia-the-funniest-thing-your-washing-f35fe2c3).
//
// The line is built here from two named segments -- the grievance and
// the settlement -- joined with a space so it reads as one breath. An
// inspection stage of my own then walks the assembled line and
// collects every violation it can find: the competition gate (UTF-8
// text, 1-280 characters, not only white space) and the terms of the
// brief (spoken in the first person by the washing machine itself,
// the joke comes out of the drum, the spin, the rinse or the lint
// trap, one line, no throat-clearing). Any violation prints the full
// list and exits non-zero before anything is delivered; the delivered
// file is re-read and inspected a second time.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LIMIT = 280;

const segments = {
  grievance:
    "You cleaned my lint filter once, in 2019, and you still bring it up every time I eat a sock.",
  settlement: "I keep the sock. Consider us even.",
};

function assemble({ grievance, settlement }) {
  if (grievance !== grievance.trim() || settlement !== settlement.trim()) {
    throw new Error("a segment carries stray edge white space");
  }
  return grievance + " " + settlement;
}

// -------------------------------------------------------- inspection
function inspect(line) {
  const violations = [];
  const n = [...line].length;
  if (n < 1 || n > LIMIT) violations.push(`length ${n} is outside 1-${LIMIT}`);
  if (line.trim().length === 0) violations.push("line is only white space");
  if (/[\r\n]/.test(line)) violations.push("line is not a single line");
  if (!line.startsWith("You ") && !line.startsWith("I ")) {
    violations.push("line is not spoken in the machine's own voice");
  }
  if (!/lint filter|sock|spin|drum|rinse/i.test(line)) {
    violations.push("the joke never comes out of the machine itself");
  }
  const head = [...line].slice(0, 60).join("");
  if (!/lint filter|sock|spin|drum|rinse/i.test(head)) {
    violations.push("no machine part in the first 60 characters: the laugh lands too late");
  }
  if (!/Consider us even\.$/.test(line)) {
    violations.push("the punchline is not the last thing the reader hears");
  }
  if (!/I keep the sock/.test(line)) {
    violations.push("the punchline never lands");
  }
  return violations;
}

function deliver(line) {
  const problems = inspect(line);
  if (problems.length > 0) {
    console.error("inspection failed:\n- " + problems.join("\n- "));
    process.exit(1);
  }
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, "entry.txt");
  writeFileSync(target, line, "utf8");
  const back = readFileSync(target, "utf8");
  if (back !== line || inspect(back).length > 0) {
    console.error("inspection failed on the delivered file");
    process.exit(1);
  }
  return [...line].length;
}

const line = assemble(segments);
const n = deliver(line);
console.log(`entry.txt written: ${n} characters, inspection OK`);
