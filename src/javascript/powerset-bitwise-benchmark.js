/**
 * Benchmark comparison of bitwise powerset generation
 * with and without precalculated bit masks
 */

// ============================================================================
// GLOBAL BIT MASKS (computed once, 64 slots)
// ============================================================================
const GLOBAL_BIT_MASKS = new Array(64);
for (let i = 0; i < 64; i++) {
  GLOBAL_BIT_MASKS[i] = 1 << i;
}

// ============================================================================
// VERSION 1: Without Precalculation (compute on each iteration)
// ============================================================================
function* generatePowersetNoPrecalc(arr) {
  if (!Array.isArray(arr) || arr.length === 0) {
    throw new Error('Input must be a non-empty array');
  }

  const n = arr.length;
  const totalSubsets = 1 << n;

  for (let mask = 0; mask < totalSubsets; mask++) {
    const subset = [];
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) {  // Calculate bit shift every time
        subset.push(arr[i]);
      }
    }
    yield subset;
  }
}

// ============================================================================
// VERSION 2: With Local Precalculation (compute once per call)
// ============================================================================
function* generatePowersetWithLocalPrecalc(arr) {
  if (!Array.isArray(arr) || arr.length === 0) {
    throw new Error('Input must be a non-empty array');
  }

  const n = arr.length;
  const totalSubsets = 1 << n;

  // Precalculate bit masks locally
  const bitMasks = new Array(n);
  for (let i = 0; i < n; i++) {
    bitMasks[i] = 1 << i;
  }

  for (let mask = 0; mask < totalSubsets; mask++) {
    const subset = [];
    for (let i = 0; i < n; i++) {
      if (mask & bitMasks[i]) {  // Use local precalculated mask
        subset.push(arr[i]);
      }
    }
    yield subset;
  }
}

// ============================================================================
// VERSION 3: With Global Precalculation (64 slots, computed once)
// ============================================================================
function* generatePowersetWithGlobalPrecalc(arr) {
  if (!Array.isArray(arr) || arr.length === 0) {
    throw new Error('Input must be a non-empty array');
  }

  const n = arr.length;
  const totalSubsets = 1 << n;

  for (let mask = 0; mask < totalSubsets; mask++) {
    const subset = [];
    for (let i = 0; i < n; i++) {
      if (mask & GLOBAL_BIT_MASKS[i]) {  // Use global precalculated mask
        subset.push(arr[i]);
      }
    }
    yield subset;
  }
}

// ============================================================================
// VERIFICATION
// ============================================================================
console.log('=====================================');
console.log('BITWISE POWERSET: Precalculation Impact');
console.log('=====================================\n');

const testSet = [1, 2, 3];
console.log(`Test with input: ${JSON.stringify(testSet)}\n`);

console.log('Version 1 (No Precalc):');
let index1 = 0;
for (const subset of generatePowersetNoPrecalc(testSet)) {
  console.log(`  Subset #${++index1}: ${JSON.stringify(subset)}`);
}

console.log('\nVersion 2 (Local Precalc):');
let index2 = 0;
for (const subset of generatePowersetWithLocalPrecalc(testSet)) {
  console.log(`  Subset #${++index2}: ${JSON.stringify(subset)}`);
}

console.log('\nVersion 3 (Global Precalc):');
let index3 = 0;
for (const subset of generatePowersetWithGlobalPrecalc(testSet)) {
  console.log(`  Subset #${++index3}: ${JSON.stringify(subset)}`);
}

// ============================================================================
// PERFORMANCE BENCHMARK (20 iterations)
// ============================================================================
console.log('\n=====================================');
console.log('PERFORMANCE COMPARISON (20 iterations)');
console.log('=====================================\n');

const largeSet = Array.from({ length: 15 }, (_, i) => i + 1);
const iterations = 20;

// Benchmark Version 1 (No Precalc)
const times1 = [];
let count1 = 0;
for (let iteration = 0; iteration < iterations; iteration++) {
  const start = performance.now();
  let iterationCount = 0;
  for (const _ of generatePowersetNoPrecalc(largeSet)) {
    iterationCount++;
  }
  const end = performance.now();
  times1.push(end - start);
  count1 = iterationCount;
}

const avg1 = times1.reduce((sum, t) => sum + t, 0) / times1.length;
const min1 = Math.min(...times1);
const max1 = Math.max(...times1);

console.log('Version 1 (No Precalculation):');
console.log(`  Average: ${avg1.toFixed(3)}ms`);
console.log(`  Min:     ${min1.toFixed(3)}ms`);
console.log(`  Max:     ${max1.toFixed(3)}ms`);
console.log(`  Generated ${count1} subsets\n`);

// Benchmark Version 2 (Local Precalc)
const times2 = [];
let count2 = 0;
for (let iteration = 0; iteration < iterations; iteration++) {
  const start = performance.now();
  let iterationCount = 0;
  for (const _ of generatePowersetWithLocalPrecalc(largeSet)) {
    iterationCount++;
  }
  const end = performance.now();
  times2.push(end - start);
  count2 = iterationCount;
}

const avg2 = times2.reduce((sum, t) => sum + t, 0) / times2.length;
const min2 = Math.min(...times2);
const max2 = Math.max(...times2);

console.log('Version 2 (Local Precalculation):');
console.log(`  Average: ${avg2.toFixed(3)}ms`);
console.log(`  Min:     ${min2.toFixed(3)}ms`);
console.log(`  Max:     ${max2.toFixed(3)}ms`);
console.log(`  Generated ${count2} subsets\n`);

// Benchmark Version 3 (Global Precalc)
const times3 = [];
let count3 = 0;
for (let iteration = 0; iteration < iterations; iteration++) {
  const start = performance.now();
  let iterationCount = 0;
  for (const _ of generatePowersetWithGlobalPrecalc(largeSet)) {
    iterationCount++;
  }
  const end = performance.now();
  times3.push(end - start);
  count3 = iterationCount;
}

const avg3 = times3.reduce((sum, t) => sum + t, 0) / times3.length;
const min3 = Math.min(...times3);
const max3 = Math.max(...times3);

console.log('Version 3 (Global Precalculation):');
console.log(`  Average: ${avg3.toFixed(3)}ms`);
console.log(`  Min:     ${min3.toFixed(3)}ms`);
console.log(`  Max:     ${max3.toFixed(3)}ms`);
console.log(`  Generated ${count3} subsets\n`);

console.log('=====================================');
console.log('RESULTS');
console.log('=====================================');

// Find the fastest
const times = [
  { name: 'No Precalc', avg: avg1 },
  { name: 'Local Precalc', avg: avg2 },
  { name: 'Global Precalc', avg: avg3 }
];
times.sort((a, b) => a.avg - b.avg);

console.log('Ranking (fastest to slowest):');
times.forEach((t, i) => {
  const symbol = i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉';
  console.log(`  ${symbol} ${t.name}: ${t.avg.toFixed(3)}ms`);
});

console.log('\nSpeed comparison (relative to fastest):');
const fastest = times[0].avg;
console.log(`  No Precalc:     ${(avg1 / fastest).toFixed(2)}x`);
console.log(`  Local Precalc:  ${(avg2 / fastest).toFixed(2)}x`);
console.log(`  Global Precalc: ${(avg3 / fastest).toFixed(2)}x`);

console.log('\n=====================================');
console.log('ANALYSIS');
console.log('=====================================');
console.log('Bit shift operations:');
console.log(`  No Precalc:     ${count1 * largeSet.length} shifts (computed in hot loop)`);
console.log(`  Local Precalc:  ${largeSet.length} shifts (computed per function call)`);
console.log(`  Global Precalc: 64 shifts (computed once at startup)`);
console.log('\nMemory access patterns:');
console.log('  No Precalc:     Pure computation, no array lookups');
console.log('  Local Precalc:  Array created per call, local scope access');
console.log('  Global Precalc: Single array, global scope access');
console.log('\nNote: Modern JS engines (V8) are highly optimized.');
console.log('The actual performance depends on:');
console.log('  • JIT compiler optimizations');
console.log('  • CPU instruction pipelining');
console.log('  • Cache locality');
console.log('  • Array access overhead vs. bit shift cost');

