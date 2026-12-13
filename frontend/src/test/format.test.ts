import { describe, expect, it } from "vitest";
import { formatRupees } from "../utils/format";

describe("formatRupees", () => {
  it("uses Indian grouping and displays whole rupees without changing the source amount", () => {
    const storedPrice = 1200.75;
    expect(formatRupees(storedPrice)).toBe("₹1,200");
    expect(formatRupees(31.01)).toBe("₹30");
    expect(storedPrice).toBe(1200.75);
  });
});
