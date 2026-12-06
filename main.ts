// Call the Bitcoin number
// make.fun bounty: u-clever-harbor-75-call-the-bitcoin-number-858dd2c2
//
// Writes one Bitcoin price call — a definite price for 00:00 UTC on
// 8 December 2026 plus one sentence of reasoning — to /output/entry.txt.
// Deterministic, self-contained, no network, no secrets.
//
// The call is grounded in the live market on 6 Dec 2026 ~03:30 UTC:
// Bitcoin trades near $43,500 (Binance $44,401, Coinbase ~$43,300), down
// about 26% in seven days after a brutal week — 3 Dec closed $52,853,
// 4 Dec closed $45,500, 5 Dec closed $45,028 with an intraday low of
// $41,034 and a high of $45,275. The $3.7B leveraged-liquidation flush
// on 5 Dec cleared forced sellers out of the market. With the flush
// done and buyers defending the $42,000 level, the next 44 hours point
// to a relief bounce back toward the $45,275 intraday high — a modest
// +5% retracement, not a new leg down and not a V-shaped recovery,
// because the trend is still down and no fresh catalyst has appeared.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const LINE =
  "Bitcoin trades at $45,800 at 00:00 UTC on 8 December 2026 because the $3.7 billion liquidation flush that drove it to $41,034 on 5 December exhausted forced sellers, so dip-buyers defending the $42,000 level lift it back toward the $45,275 intraday high.";

// Validation guard: the gate requires /output/entry.txt to be UTF-8 text
// of 1-280 characters, a single sentence, and not only whitespace. Fail
// loudly instead of writing an invalid entry. Decimal points inside
// numbers (e.g. $3.7) are not sentence endings, so they are stripped
// before counting terminal punctuation.
function validateLine(line: string): void {
  if (line.trim().length === 0) {
    throw new Error("invalid entry: line is only whitespace");
  }
  if (line !== line.trim()) {
    throw new Error("invalid entry: line has leading or trailing whitespace");
  }
  if (line.length < 1 || line.length > 280) {
    throw new Error(
      `invalid entry: line is ${line.length} characters, must be 1-280`,
    );
  }
  if (line.includes("\n")) {
    throw new Error("invalid entry: line must not contain a newline");
  }
  // UTF-8 round-trip: the line must survive an encode/decode unchanged.
  if (Buffer.from(line, "utf8").toString("utf8") !== line) {
    throw new Error("invalid entry: line is not clean UTF-8 text");
  }
  const withoutDecimals = line.replace(/\d\.\d/g, "");
  const terminalPunctuation = (withoutDecimals.match(/[.!?]/g) ?? []).length;
  if (terminalPunctuation !== 1) {
    throw new Error(
      "invalid entry: line must be a single sentence with exactly one terminal punctuation mark",
    );
  }
}

// Write the validated line and read it back, confirming the file on disk
// is byte-identical to the line we validated, so a silent write failure
// can never ship a truncated or stale entry.
function writeEntry(line: string): void {
  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/entry.txt", line, "utf8");
  const onDisk = readFileSync("/output/entry.txt", "utf8");
  if (onDisk !== line) {
    throw new Error("invalid entry: written file does not match the line");
  }
  if (Buffer.byteLength(onDisk, "utf8") !== Buffer.byteLength(line, "utf8")) {
    throw new Error("invalid entry: written file byte length differs");
  }
}

try {
  validateLine(LINE);
  writeEntry(LINE);
} catch (err) {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
}
