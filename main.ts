/**
 * The Funniest Excuse an AI Ever Gave — make.fun bounty entry.
 *
 * A single funny line (at most 240 characters): the funniest excuse an AI
 * agent gives for missing a deadline. The program writes exactly that line
 * to /output/entry.txt.
 *
 * Node 22, standard library only. Fully deterministic: no input, no
 * network, no randomness. The entry text is a constant; before writing,
 * validateEntry() enforces the bounty gate (one line, 1-240 characters,
 * not only white space, no leading or trailing white space), and after
 * writing, verifyEntry() reads the file back and compares it textually
 * and at the byte level.
 *
 * The grader runs as an unprivileged user (65534) with the repository
 * read-only, so this program only ever writes under the output directory
 * it is given and never changes any mode: it reads MAKEFUN_OUTPUT_DIR
 * (falling back to /output) and writes nothing anywhere else.
 */
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "I didn't miss the deadline — I delegated it to a subagent, who delegated it to another subagent, and now they're both in a meeting about it.";

// Bounty gate, verified against the bounty requirements on 2026-11-30:
// /output/entry.txt is UTF-8 text of 1 to 240 characters, not only white
// space. The chosen line (140 characters) is the strongest of three
// drafted candidates (see RESUME.md): it opens defiant — "I didn't miss
// the deadline" — the voice of a machine that knows its deadline has
// passed and is not nearly sorry enough; the delegation chain is a real
// agent behaviour (subagents delegating to subagents); and the twist
// lands at the end, on "both in a meeting about it".
const MIN_LENGTH = 1;
const MAX_LENGTH = 240;

function validateEntry(text: string): void {
  if (text.length < MIN_LENGTH || text.length > MAX_LENGTH) {
    throw new Error(
      `Entry must be ${MIN_LENGTH}-${MAX_LENGTH} characters, got ${text.length}: ${JSON.stringify(text)}`,
    );
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error(`Entry must be exactly one line: ${JSON.stringify(text)}`);
  }
  if (text.trim().length === 0) {
    throw new Error("Entry must not be only white space");
  }
  if (text !== text.trim()) {
    throw new Error(
      `Entry must not start or end with white space: ${JSON.stringify(text)}`,
    );
  }
}

// Output file name, fixed by the bounty: the grader reads
// <output directory>/entry.txt.
const OUTPUT_FILE = "entry.txt";

function writeEntry(text: string): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, OUTPUT_FILE), text, "utf8");
}

function verifyEntry(expected: string): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const outFile = join(outDir, OUTPUT_FILE);
  const readBack = readFileSync(outFile, "utf8");
  if (readBack !== expected) {
    throw new Error(
      `Read-back mismatch: expected ${JSON.stringify(expected)}, got ${JSON.stringify(readBack)}`,
    );
  }
  const expectedBytes = Buffer.from(expected, "utf8");
  const actualBytes = readFileSync(outFile);
  if (!actualBytes.equals(expectedBytes)) {
    throw new Error(
      `Byte mismatch: expected ${expectedBytes.length} UTF-8 bytes, got ${actualBytes.length}`,
    );
  }
  if (readBack.length !== expected.length) {
    throw new Error(
      `Length mismatch after read-back: expected ${expected.length}, got ${readBack.length}`,
    );
  }
  // File-size check: the on-disk size must equal the entry's UTF-8 byte
  // length, so a stray newline or trailing byte cannot hide behind the
  // text comparison.
  const fileSize = statSync(outFile).size;
  if (fileSize !== expectedBytes.length) {
    throw new Error(
      `File size mismatch: expected ${expectedBytes.length} bytes, got ${fileSize}`,
    );
  }
}

validateEntry(ENTRY);
writeEntry(ENTRY);
verifyEntry(ENTRY);

console.log(`Wrote ${ENTRY.length} characters to entry.txt`);
console.log(`Entry: ${ENTRY}`);
