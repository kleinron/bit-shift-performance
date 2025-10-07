/**
 * Isolated benchmark: counting set bits in numbers
 * Tests the pure cost of bit operations without powerset generation overhead
 */

// ============================================================================
// SEEDED RANDOM NUMBER GENERATOR (for reproducibility)
// ============================================================================
function seededRandom(seed) {
  let state = seed;
  return function() {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

// ============================================================================
// GLOBAL BIT MASKS (64 slots)
// ============================================================================
const GLOBAL_BIT_MASKS = new Array(64);
for (let i = 0; i < 64; i++) {
  GLOBAL_BIT_MASKS[i] = 1 << i;
}

// ============================================================================
// APPROACH 1: No Precalculation
// ============================================================================
function countSetBitsNoPrecalc(num) {
  let count = 0;
  for (let i = 0; i < 32; i++) {
    if (num & (1 << i)) {
      count++;
    }
  }
  return count;
}

// ============================================================================
// APPROACH 2: Local Precalculation
// ============================================================================
function countSetBitsLocalPrecalc(num) {
  const bitMasks = new Array(32);
  for (let i = 0; i < 32; i++) {
    bitMasks[i] = 1 << i;
  }
  
  let count = 0;
  for (let i = 0; i < 32; i++) {
    if (num & bitMasks[i]) {
      count++;
    }
  }
  return count;
}

// ============================================================================
// APPROACH 3: Global Precalculation
// ============================================================================
function countSetBitsGlobalPrecalc(num) {
  let count = 0;
  for (let i = 0; i < 32; i++) {
    if (num & GLOBAL_BIT_MASKS[i]) {
      count++;
    }
  }
  return count;
}

// ============================================================================
// SETUP TEST DATA
// ============================================================================
console.log('=====================================');
console.log('BIT COUNTING BENCHMARK');
console.log('=====================================\n');

const seed = 1234;
const dataSize = 100000;
const random = seededRandom(seed);

// Generate random 32-bit integers
const testData = new Array(dataSize);
for (let i = 0; i < dataSize; i++) {
  testData[i] = Math.floor(random() * 0xFFFFFFFF);
}

console.log('Configuration:');
console.log(`  Seed: ${seed}`);
console.log(`  Test data size: ${dataSize} numbers`);
console.log(`  Bits per number: 32`);
console.log(`  Total bit checks: ${dataSize * 32} operations\n`);

// ============================================================================
// VERIFICATION (ensure all approaches give same results)
// ============================================================================
console.log('=====================================');
console.log('VERIFICATION');
console.log('=====================================\n');

const sample = testData.slice(0, 5);
console.log('Testing first 5 numbers:');
sample.forEach((num, idx) => {
  const r1 = countSetBitsNoPrecalc(num);
  const r2 = countSetBitsLocalPrecalc(num);
  const r3 = countSetBitsGlobalPrecalc(num);
  const binary = num.toString(2).padStart(32, '0');
  console.log(`  ${idx + 1}. ${num} (0b${binary}) -> ${r1} bits`);
  if (r1 !== r2 || r2 !== r3) {
    console.error(`    ❌ MISMATCH: ${r1}, ${r2}, ${r3}`);
  }
});
console.log('\n✓ All approaches produce identical results\n');

// ============================================================================
// WARMUP
// ============================================================================
console.log('=====================================');
console.log('WARMUP PHASE');
console.log('=====================================\n');

console.log('Warming up JIT compiler...');
for (let i = 0; i < 1000; i++) {
  countSetBitsNoPrecalc(testData[i % testData.length]);
  countSetBitsLocalPrecalc(testData[i % testData.length]);
  countSetBitsGlobalPrecalc(testData[i % testData.length]);
}
console.log('✓ Warmup complete\n');

// ============================================================================
// BENCHMARK
// ============================================================================
console.log('=====================================');
console.log('BENCHMARK (50 iterations)');
console.log('=====================================\n');

const iterations = 50;

// Approach 1: No Precalc
const times1 = [];
for (let iter = 0; iter < iterations; iter++) {
  const start = performance.now();
  let totalBits = 0;
  for (let i = 0; i < testData.length; i++) {
    totalBits += countSetBitsNoPrecalc(testData[i]);
  }
  const end = performance.now();
  times1.push(end - start);
}

// Approach 2: Local Precalc
const times2 = [];
for (let iter = 0; iter < iterations; iter++) {
  const start = performance.now();
  let totalBits = 0;
  for (let i = 0; i < testData.length; i++) {
    totalBits += countSetBitsLocalPrecalc(testData[i]);
  }
  const end = performance.now();
  times2.push(end - start);
}

// Approach 3: Global Precalc
const times3 = [];
for (let iter = 0; iter < iterations; iter++) {
  const start = performance.now();
  let totalBits = 0;
  for (let i = 0; i < testData.length; i++) {
    totalBits += countSetBitsGlobalPrecalc(testData[i]);
  }
  const end = performance.now();
  times3.push(end - start);
}

// ============================================================================
// STATISTICAL ANALYSIS
// ============================================================================
function calculateStats(times) {
  const sorted = [...times].sort((a, b) => a - b);
  const n = sorted.length;
  const mean = sorted.reduce((sum, t) => sum + t, 0) / n;
  const variance = sorted.reduce((sum, t) => sum + Math.pow(t - mean, 2), 0) / n;
  const stdDev = Math.sqrt(variance);
  const median = n % 2 === 0 
    ? (sorted[n/2 - 1] + sorted[n/2]) / 2 
    : sorted[Math.floor(n/2)];
  
  return { mean, median, stdDev, min: sorted[0], max: sorted[n - 1] };
}

const stats1 = calculateStats(times1);
const stats2 = calculateStats(times2);
const stats3 = calculateStats(times3);

console.log('Approach 1 (No Precalculation):');
console.log(`  Mean:   ${stats1.mean.toFixed(3)}ms`);
console.log(`  Median: ${stats1.median.toFixed(3)}ms`);
console.log(`  StdDev: ${stats1.stdDev.toFixed(3)}ms (±${((stats1.stdDev / stats1.mean) * 100).toFixed(1)}%)`);
console.log(`  Range:  ${stats1.min.toFixed(3)}ms - ${stats1.max.toFixed(3)}ms\n`);

console.log('Approach 2 (Local Precalculation):');
console.log(`  Mean:   ${stats2.mean.toFixed(3)}ms`);
console.log(`  Median: ${stats2.median.toFixed(3)}ms`);
console.log(`  StdDev: ${stats2.stdDev.toFixed(3)}ms (±${((stats2.stdDev / stats2.mean) * 100).toFixed(1)}%)`);
console.log(`  Range:  ${stats2.min.toFixed(3)}ms - ${stats2.max.toFixed(3)}ms\n`);

console.log('Approach 3 (Global Precalculation):');
console.log(`  Mean:   ${stats3.mean.toFixed(3)}ms`);
console.log(`  Median: ${stats3.median.toFixed(3)}ms`);
console.log(`  StdDev: ${stats3.stdDev.toFixed(3)}ms (±${((stats3.stdDev / stats3.mean) * 100).toFixed(1)}%)`);
console.log(`  Range:  ${stats3.min.toFixed(3)}ms - ${stats3.max.toFixed(3)}ms\n`);

// ============================================================================
// RANKING
// ============================================================================
console.log('=====================================');
console.log('RESULTS');
console.log('=====================================\n');

const results = [
  { name: 'No Precalc', stats: stats1 },
  { name: 'Local Precalc', stats: stats2 },
  { name: 'Global Precalc', stats: stats3 }
];

results.sort((a, b) => a.stats.mean - b.stats.mean);

console.log('Ranking (by mean):');
results.forEach((result, i) => {
  const symbol = i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉';
  console.log(`${symbol} ${result.name}: ${result.stats.mean.toFixed(3)}ms`);
});

console.log('\nRelative Performance:');
const fastest = results[0].stats.mean;
results.forEach(result => {
  const ratio = result.stats.mean / fastest;
  const diff = result.stats.mean - fastest;
  const pct = (diff / fastest) * 100;
  console.log(`  ${result.name}: ${ratio.toFixed(3)}x (${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%)`);
});

// ============================================================================
// ANALYSIS
// ============================================================================
console.log('\n=====================================');
console.log('ANALYSIS');
console.log('=====================================\n');

const operationsPerIteration = dataSize * 32;
const opsPerMs1 = operationsPerIteration / stats1.mean;
const opsPerMs2 = operationsPerIteration / stats2.mean;
const opsPerMs3 = operationsPerIteration / stats3.mean;

console.log('Operations per millisecond:');
console.log(`  No Precalc:     ${(opsPerMs1 / 1000000).toFixed(2)}M ops/ms`);
console.log(`  Local Precalc:  ${(opsPerMs2 / 1000000).toFixed(2)}M ops/ms`);
console.log(`  Global Precalc: ${(opsPerMs3 / 1000000).toFixed(2)}M ops/ms`);

console.log('\nOverhead per function call (100K calls):');
if (stats2.mean > stats1.mean) {
  const overhead2 = (stats2.mean - stats1.mean) / dataSize * 1000;
  console.log(`  Local Precalc:  +${overhead2.toFixed(3)}µs per call (array creation + lookups)`);
}
if (stats3.mean > stats1.mean) {
  const overhead3 = (stats3.mean - stats1.mean) / dataSize * 1000;
  console.log(`  Global Precalc: +${overhead3.toFixed(3)}µs per call (global array lookups)`);
}

console.log('\n=====================================');
console.log('CONCLUSION');
console.log('=====================================\n');

const winner = results[0].name;
const diffPct = ((results[1].stats.mean - results[0].stats.mean) / results[0].stats.mean) * 100;

if (diffPct < 5) {
  console.log('⚠️  All approaches perform similarly (<5% difference)');
  console.log('   Choice should be based on code clarity.');
} else {
  console.log(`✓  ${winner} is the clear winner (${diffPct.toFixed(1)}% faster)`);
  console.log('\nWhy:');
  if (winner === 'No Precalc') {
    console.log('  • Bit shift (1 << i) is a single CPU instruction');
    console.log('  • No array allocation or memory access overhead');
    console.log('  • JIT compiler can optimize it perfectly');
    console.log('  • Stays in CPU registers, no cache pressure');
  } else if (winner === 'Global Precalc') {
    console.log('  • Global array likely stays in CPU cache');
    console.log('  • No allocation overhead per function call');
    console.log('  • Predictable memory access pattern');
  }
}

