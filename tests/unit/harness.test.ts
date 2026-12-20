import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

// Proves fast-check runs under Vitest. Property tests from design §13 land
// with the modules they cover.
describe("property test harness", () => {
  it("runs fast-check properties", () => {
    fc.assert(
      fc.property(fc.array(fc.integer()), (xs) => {
        expect([...xs].reverse().reverse()).toEqual(xs);
      }),
    );
  });
});
