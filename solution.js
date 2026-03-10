const fs = require("fs");

const data = fs.readFileSync("data.txt", "utf-8").trim();
const reports = data.split("\n").map(line => line.trim().split(/\s+/).map(Number));

function isValidDiff(d, dir) {
  if (dir === 1) return d >= 1 && d <= 3;
  return d >= -3 && d <= -1;
}

function isSafeSkipping(levels, skip) {
  let prev = -1;
  let dir = 0;

  for (let i = 0; i < levels.length; i++) {
    if (i === skip) continue;
    if (prev === -1) { prev = i; continue; }

    const d = levels[i] - levels[prev];

    if (dir === 0) {
      if (d === 0) return false;
      dir = d > 0 ? 1 : -1;
    }

    if (!isValidDiff(d, dir)) return false;
    prev = i;
  }
  return true;
}

function isSafe(levels) {
  return isSafeSkipping(levels, -1);
}

function isSafeWithDampener(levels) {
  if (isSafe(levels)) return true;

  // Walk to find first bad pair, then only try removing around that spot
  let dir = 0;
  for (let i = 0; i < levels.length - 1; i++) {
    const d = levels[i + 1] - levels[i];
    if (dir === 0) {
      if (d === 0 || d > 3 || d < -3) {
        return isSafeSkipping(levels, i) || isSafeSkipping(levels, i + 1);
      }
      dir = d > 0 ? 1 : -1;
      if (i === 0) continue;
    }
    if (!isValidDiff(d, dir)) {
      return isSafeSkipping(levels, i)
          || isSafeSkipping(levels, i + 1)
          || (i === 1 && isSafeSkipping(levels, 0));
    }
  }
  return true;
}

let safeCount = 0;
let dampenedSafeCount = 0;

for (const report of reports) {
  if (isSafe(report)) safeCount++;
  if (isSafeWithDampener(report)) dampenedSafeCount++;
}

console.log(`Total reports: ${reports.length}`);
console.log(`Part 1 - Safe reports: ${safeCount}`);
console.log(`Part 2 - Safe reports (with dampener): ${dampenedSafeCount}`);
