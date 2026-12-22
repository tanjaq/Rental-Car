const { price } = require("./rentalPrice");

// Expected values are calculated independently from the business rules.
function quote(type, age, years, start = "2026-03-02", end = start, dropoff = "Tallinn") {
  return price("Tallinn", dropoff, start, end, type, age, years);
}

describe("Rental eligibility and vehicle classes", () => {
  test("rejects an invalid age", () => {
    expect(quote("Compact", "abc", 3)).toBe("Invalid driver age");
  });

  test("rejects a 17-year-old", () => {
    expect(quote("Compact", 17, 1)).toBe("Driver too young - cannot quote the price");
  });

  test.each([18, 19, 20, 21, 22])("allows Compact at age %i", (age) => {
    expect(quote("Compact", age, 3)).toBe(`$${age}`);
  });

  test.each(["Electric", "Cabrio", "Racer"])("restricts %s at age 21", (type) => {
    expect(quote(type, 21, 3)).toBe("Drivers 21 y/o or less can only rent Compact vehicles");
  });

  test.each(["Compact", "Electric", "Cabrio", "Racer"])("allows %s at age 22", (type) => {
    expect(quote(type, 22, 3)).toBe("$22");
  });

  test("accepts form values regardless of letter case and accepts numeric strings", () => {
    expect(quote("cabrio", "30", "5")).toBe("$30");
  });

  test("rejects an unknown vehicle class", () => {
    expect(quote("Truck", 30, 5)).toBe("Unknown vehicle class");
  });

  test.each([0, 0.99, undefined])("rejects license experience %s", (years) => {
    expect(quote("Compact", 30, years))
      .toBe("Driver must have held a driving license for at least one year");
  });
});

describe("Inclusive UTC dates and season boundaries", () => {
  test.each([
    ["2026-03-31", "2026-03-31", "$40"],
    ["2026-04-01", "2026-04-01", "$46"],
    ["2026-10-31", "2026-10-31", "$48.3"],
    ["2026-11-01", "2026-11-01", "$42"],
    ["2026-03-31", "2026-04-01", "$92"],
    ["2026-10-31", "2026-11-01", "$96.6"],
    ["2026-12-31", "2027-01-01", "$80"],
    ["2026-03-30", "2026-11-01", "$10124.6"],
    ["2026-12-31", "2027-04-01", "$4291.8"],
    ["2028-02-28", "2028-03-01", "$120"]
  ])("%s to %s costs %s", (start, end, expected) => {
    expect(quote("Compact", 40, 5, start, end)).toBe(expected);
  });

  test("works with timestamps received from the Express form", () => {
    expect(quote("Compact", 40, 5, Date.parse("2026-03-02"), Date.parse("2026-03-04")))
      .toBe("$120");
  });

  test.each([
    ["invalid", "2026-03-02"],
    ["2026-03-02", "invalid"],
    ["2026-03-03", "2026-03-02"]
  ])("rejects invalid date interval %s to %s", (start, end) => {
    expect(quote("Compact", 40, 5, start, end)).toBe("Invalid rental dates");
  });
});

describe("Pricing and independent boundaries", () => {
  test.each([
    ["Racer", 25, 5, "2026-05-04", "2026-05-04", "$43.13"],
    ["Racer", 26, 5, "2026-05-04", "2026-05-04", "$29.9"],
    ["Racer", 25, 5, "2026-03-02", "2026-03-02", "$25"],
    ["Compact", 30, 5, "2026-03-01", "2026-03-10", "$304.5"],
    ["Compact", 30, 5, "2026-03-01", "2026-03-11", "$301.05"],
    ["Compact", 30, 5, "2026-04-01", "2026-04-11", "$384.68"],
    ["Compact", 30, 1, "2026-03-02", "2026-03-02", "$39"],
    ["Compact", 30, 1.99, "2026-03-02", "2026-03-02", "$39"],
    ["Compact", 30, 2, "2026-03-02", "2026-03-02", "$30"],
    ["Compact", 30, 2.99, "2026-04-01", "2026-04-02", "$99"],
    ["Compact", 30, 3, "2026-04-01", "2026-04-02", "$69"],
    ["Compact", 30, 2.5, "2026-03-02", "2026-03-03", "$60"],
    ["Compact", 30, 1.5, "2026-04-01", "2026-04-03", "$179.55"]
  ])("%s age %i, license %f, %s to %s: %s", (type, age, years, start, end, expected) => {
    expect(quote(type, age, years, start, end)).toBe(expected);
  });

  test("applies a single one-way fee after all rental charges", () => {
    expect(quote("Compact", 30, 1.5, "2026-04-01", "2026-04-03", "Tartu"))
      .toBe("$204.55");
  });

  test("does not charge a one-way fee for the same location with different case", () => {
    expect(quote("Compact", 30, 5, "2026-03-02", "2026-03-02", " tallinn ")).toBe("$30");
  });
});
