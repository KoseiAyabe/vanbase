import { describe, expect, it } from "vitest";
import { fitWithin } from "@/lib/cropImage";

describe("fitWithin", () => {
  it("shrinks a phone photo so the longer side fits", () => {
    expect(fitWithin(4032, 3024, 1600)).toEqual({ width: 1600, height: 1200 });
    expect(fitWithin(3024, 3024, 512)).toEqual({ width: 512, height: 512 });
  });

  it("keeps a crop that is already small enough", () => {
    expect(fitWithin(800, 600, 1600)).toEqual({ width: 800, height: 600 });
  });
});
