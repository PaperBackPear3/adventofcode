import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmdirSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

test("robot follows the repeating waypoints", () => {
  const dir = mkdtempSync(join(tmpdir(), "day2-test-"));
  const input = join(dir, "input.txt");
  const main = fileURLToPath(new URL("./main.ts", import.meta.url));

  try {
    for (const [program, expected] of [
      ["obbvb", 16],
      ["roygbv", 11],
      ["vbgyor", 30],
      ["vvvvvv", 35],
      ["r", 6],
      ["vr", 6],
      ["", 0],
    ] as const) {
      writeFileSync(input, program);
      const result = spawnSync(process.execPath, [main, input], { encoding: "utf8" });
      assert.equal(result.status, 0, result.stderr);
      assert.equal(result.stdout.trim(), `part 1: ${expected}`, program);
    }

    writeFileSync(input, "rx");
    const result = spawnSync(process.execPath, [main, input], { encoding: "utf8" });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Unknown waypoint color: x/);
  } finally {
    unlinkSync(input);
    rmdirSync(dir);
  }
});
