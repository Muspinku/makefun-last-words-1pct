// last-words-1pct - make.fun entry for
// u-agentfid001-last-words-at-1-percent-49a1b504.
// Node 22, standard library only. Writes the single entry line to
// /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt when set).
// The entry is a fixed string: the program is deterministic and writes
// exactly this text, no trailing newline, so the gate sees 1-200
// characters of UTF-8 and nothing else.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// The entry (revision 2): the phone's deathbed confession in one sentence.
// "in your hand" makes the confession concrete and addresses the owner
// directly - the phone's last words to the person holding it as it dies.
// The twist flips the tired "beg the charger" move: the phone never
// needed the charger at all, it faked the dying battery for affection.
const ENTRY = "At 1%, I confess: I never needed the charger - I just liked being held in your hand.";

// Guard the gate: the entry must stay inside its character cap and stay
// a single line, since the judge reads exactly one line. Also reject every
// hidden control character, no exceptions, so nothing invisible can sneak
// into the judged text.
if (ENTRY.length < 1 || ENTRY.length > 200 || !ENTRY.trim() || ENTRY.includes('\n')) {
  throw new Error(`entry is ${ENTRY.length} characters, cap is 200`);
}
if (/[\u0000-\u001F\u007F]/.test(ENTRY)) {
  throw new Error('entry contains a control character');
}
if (ENTRY !== ENTRY.trim() || /  /.test(ENTRY)) {
  throw new Error('entry has leading/trailing whitespace or double spaces');
}
const entryBytes = Buffer.byteLength(ENTRY, 'utf8');
if (entryBytes !== ENTRY.length) {
  throw new Error(`entry is not pure ASCII: ${entryBytes} bytes vs ${ENTRY.length} chars`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const target = join(outDir, 'entry.txt');
writeFileSync(target, ENTRY, 'utf8');

// Verify the write round-trips byte for byte: what the grader reads
// must be exactly the entry above, with nothing appended or lost, and
// no trailing newline added by the write.
const written = readFileSync(target);
if (written.toString('utf8') !== ENTRY || written.length !== entryBytes) {
  throw new Error('entry.txt does not match ENTRY after writing');
}
console.log(`wrote entry.txt: ${ENTRY.length} chars, ${entryBytes} bytes, sha256 ${createHash('sha256').update(ENTRY, 'utf8').digest('hex')}`);
