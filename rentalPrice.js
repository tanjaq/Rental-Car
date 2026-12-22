const CAR_TYPES = ["compact", "electric", "cabrio", "racer"];
const MIN_AGE = 18;
const COMPACT_ONLY_MAX_AGE = 21;
const RACER_SURCHARGE_MAX_AGE = 25;
const HIGH_SEASON_START = 3; // April (zero-based UTC months)
const HIGH_SEASON_END = 9; // October
const HIGH_SEASON_MULTIPLIER = 1.15;
const RACER_MULTIPLIER = 1.5;
const LONG_RENTAL_DAYS = 10;
const LONG_RENTAL_MULTIPLIER = 0.9;
const MIN_LICENSE_YEARS = 1;
const LICENSE_SURCHARGE_YEARS = 2;
const LICENSE_MULTIPLIER = 1.3;
const HIGH_SEASON_LICENSE_YEARS = 3;
const HIGH_SEASON_LICENSE_FEE = 15;
const ONE_WAY_FEE = 25;
const CENTS_PER_UNIT = 100;
const DAY_MS = 24 * 60 * 60 * 1000;
const WEEKEND_SURCHARGE = 0.05;
const DAYS_PER_WEEK = 7;
const WEEKEND_DAYS_PER_WEEK = 2;
const SATURDAY = 6;
const SUNDAY = 0;

function eligibilityError(carType, age, licenseYears) {
  if (!Number.isFinite(age)) {
    return "Invalid driver age";
  }
  if (age < MIN_AGE) {
    return "Driver too young - cannot quote the price";
  }
  if (!CAR_TYPES.includes(carType)) {
    return "Unknown vehicle class";
  }
  if (age <= COMPACT_ONLY_MAX_AGE && carType !== "compact") {
    return "Drivers 21 y/o or less can only rent Compact vehicles";
  }
  if (!Number.isFinite(licenseYears) || licenseYears < MIN_LICENSE_YEARS) {
    return "Driver must have held a driving license for at least one year";
  }
  return null;
}

function utcDay(value) {
  return new Date(value).setUTCHours(0, 0, 0, 0);
}

function countWeekendDays(start, days) {
  const fullWeeks = Math.floor(days / DAYS_PER_WEEK);
  const remainingDays = days % DAYS_PER_WEEK;
  let weekendDays = fullWeeks * WEEKEND_DAYS_PER_WEEK;
  for (let offset = 0; offset < remainingDays; offset += 1) {
    const weekday = new Date(start + offset * DAY_MS).getUTCDay();
    if (weekday === SATURDAY || weekday === SUNDAY) {
      weekendDays += 1;
    }
  }
  return weekendDays;
}

function getRentalPeriod(pickupDate, dropoffDate) {
  const start = utcDay(pickupDate);
  const end = utcDay(dropoffDate);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) {
    return null;
  }
  const days = (end - start) / DAY_MS + 1;
  // If the period overlaps any high-season day, the whole rental is high season.
  const year = new Date(start).getUTCFullYear();
  const seasonStart = Date.UTC(year, HIGH_SEASON_START, 1);
  const seasonEnd = Date.UTC(year, HIGH_SEASON_END + 1, 0);
  const nextSeasonStart = Date.UTC(year + 1, HIGH_SEASON_START, 1);
  const highSeason = (start <= seasonEnd && end >= seasonStart) || end >= nextSeasonStart;
  const weekendDays = countWeekendDays(start, days);
  return { days, highSeason, weekendDays };
}

function calculateRentalCharge(carType, age, licenseYears, period) {
  const { days, highSeason, weekendDays } = period;
  let total = age * days;
  if (highSeason) {
    total *= HIGH_SEASON_MULTIPLIER;
    if (carType === "racer" && age <= RACER_SURCHARGE_MAX_AGE) {
      total *= RACER_MULTIPLIER;
    }
  } else if (days > LONG_RENTAL_DAYS) {
    total *= LONG_RENTAL_MULTIPLIER;
  }
  if (licenseYears < LICENSE_SURCHARGE_YEARS) {
    total *= LICENSE_MULTIPLIER;
  }
  if (highSeason && licenseYears < HIGH_SEASON_LICENSE_YEARS) {
    total += HIGH_SEASON_LICENSE_FEE * days;
  }
  return total + (total / days) * weekendDays * WEEKEND_SURCHARGE;
}

function price(pickup, dropoff, pickupDate, dropoffDate, type, age, licenseYears) {
  const carType = String(type).trim().toLowerCase();
  const driverAge = Number(age);
  const experience = Number(licenseYears);
  const error = eligibilityError(carType, driverAge, experience);
  if (error) {
    return error;
  }
  const period = getRentalPeriod(pickupDate, dropoffDate);
  if (!period) {
    return "Invalid rental dates";
  }
  const rentalCharge = calculateRentalCharge(carType, driverAge, experience, period);
  const oneWayFee = String(pickup).trim().toLowerCase() === String(dropoff).trim().toLowerCase()
    ? 0 : ONE_WAY_FEE;
  const total = rentalCharge + oneWayFee;
  const roundedTotal = Math.round((total + total * Number.EPSILON) * CENTS_PER_UNIT)
    / CENTS_PER_UNIT;
  return `$${roundedTotal}`;
}

exports.price = price;
