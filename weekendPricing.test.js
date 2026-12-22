const { price } = require("./rentalPrice");

function quote(start, end, age = 50, years = 5, dropoff = "Tallinn") {
  return price("Tallinn", dropoff, start, end, "Compact", age, years);
}

describe("Weekday/weekend pricing (TDD)", () => {
  test.each([
    ["2026-01-05", "2026-01-07", "$150"], // Monday-Wednesday, teacher example 1
    ["2026-01-08", "2026-01-10", "$152.5"], // Thursday-Saturday, teacher example 2
    ["2026-01-10", "2026-01-11", "$105"], // Saturday-Sunday
    ["2026-01-11", "2026-01-11", "$52.5"], // Sunday only
    ["2026-01-09", "2026-01-12", "$205"], // Friday-Monday
    ["2026-01-05", "2026-01-11", "$355"], // full calendar week
    ["2026-01-11", "2026-01-17", "$355"], // full week starting Sunday
    ["2026-01-05", "2026-01-12", "$405"], // full week plus weekday
    ["2026-01-10", "2026-01-17", "$407.5"] // full week plus Saturday
  ])("%s to %s: %s", (start, end, expected) => {
    expect(quote(start, end)).toBe(expected);
  });

  test("weekend surcharge combines with existing low-season long rental discount", () => {
    // 11 days at 30 * .9; two of those days cost 5% more.
    expect(quote("2026-03-02", "2026-03-12", 30)).toBe("$299.7");
  });

  test("weekend surcharge includes recurring fees, not the flat one-way fee", () => {
    // 3 days at (30 * 1.15 * 1.30 + 15), two at 105%; one-way fee 25.
    expect(quote("2026-04-04", "2026-04-06", 30, 1.5, "Tartu")).toBe("$210.54");
  });
});
