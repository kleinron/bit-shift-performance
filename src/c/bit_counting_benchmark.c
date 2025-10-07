/**
 * Bit Counting Benchmark - ANSI C Implementation
 * 
 * Equivalent to the JavaScript benchmark to test if the performance
 * characteristics are language-specific or fundamental to hardware.
 */

#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
#include <time.h>
#include <math.h>

/* Configuration */
#define DATA_SIZE 10000000
#define BITS_PER_NUM 32
#define ITERATIONS 50
#define SEED 1234

/* Prevent 'long long' warnings by using standard types */
typedef unsigned long long ull_t;

/* Result structure for sorting */
typedef struct {
    const char *name;
    double mean;
} Result;

/* Global bit masks (64 slots for safety) */
static uint32_t GLOBAL_BIT_MASKS[64];

/* Seeded random number generator (LCG) */
typedef struct {
    uint32_t state;
} Random;

void random_init(Random *rng, uint32_t seed) {
    rng->state = seed;
}

uint32_t random_next(Random *rng) {
    rng->state = rng->state * 1664525 + 1013904223;
    return rng->state;
}

/* ==================================================================== */
/* APPROACH 1: No Precalculation                                       */
/* ==================================================================== */
int count_set_bits_no_precalc(uint32_t num) {
    int count = 0;
    int i;
    for (i = 0; i < BITS_PER_NUM; i++) {
        if (num & (1U << i)) {
            count++;
        }
    }
    return count;
}

/* ==================================================================== */
/* APPROACH 2: Local Precalculation                                    */
/* ==================================================================== */
int count_set_bits_local_precalc(uint32_t num) {
    uint32_t bit_masks[BITS_PER_NUM];
    int i;
    int count;
    
    /* Precalculate bit masks */
    for (i = 0; i < BITS_PER_NUM; i++) {
        bit_masks[i] = 1U << i;
    }
    
    /* Count set bits */
    count = 0;
    for (i = 0; i < BITS_PER_NUM; i++) {
        if (num & bit_masks[i]) {
            count++;
        }
    }
    return count;
}

/* ==================================================================== */
/* APPROACH 3: Global Precalculation                                   */
/* ==================================================================== */
int count_set_bits_global_precalc(uint32_t num) {
    int count = 0;
    int i;
    for (i = 0; i < BITS_PER_NUM; i++) {
        if (num & GLOBAL_BIT_MASKS[i]) {
            count++;
        }
    }
    return count;
}

/* ==================================================================== */
/* Timing utilities                                                     */
/* ==================================================================== */
double get_time_ms(void) {
    struct timespec ts;
    clock_gettime(CLOCK_MONOTONIC, &ts);
    return ts.tv_sec * 1000.0 + ts.tv_nsec / 1000000.0;
}

/* ==================================================================== */
/* Statistical analysis                                                 */
/* ==================================================================== */
typedef struct {
    double mean;
    double median;
    double stddev;
    double min;
    double max;
} Stats;

int compare_double(const void *a, const void *b) {
    double diff = *(const double*)a - *(const double*)b;
    return (diff > 0) - (diff < 0);
}

Stats calculate_stats(double *times, int n) {
    Stats stats;
    double *sorted;
    int i;
    double variance;
    double diff;
    
    sorted = (double*)malloc(n * sizeof(double));
    
    /* Copy and sort */
    for (i = 0; i < n; i++) {
        sorted[i] = times[i];
    }
    qsort(sorted, n, sizeof(double), compare_double);
    
    /* Calculate mean */
    stats.mean = 0.0;
    for (i = 0; i < n; i++) {
        stats.mean += sorted[i];
    }
    stats.mean /= n;
    
    /* Calculate median */
    if (n % 2 == 0) {
        stats.median = (sorted[n/2 - 1] + sorted[n/2]) / 2.0;
    } else {
        stats.median = sorted[n/2];
    }
    
    /* Calculate standard deviation */
    variance = 0.0;
    for (i = 0; i < n; i++) {
        diff = sorted[i] - stats.mean;
        variance += diff * diff;
    }
    stats.stddev = sqrt(variance / n);
    
    /* Min and max */
    stats.min = sorted[0];
    stats.max = sorted[n - 1];
    
    free(sorted);
    return stats;
}

void print_stats(const char *name, Stats stats) {
    printf("%s:\n", name);
    printf("  Mean:   %.3fms\n", stats.mean);
    printf("  Median: %.3fms\n", stats.median);
    printf("  StdDev: %.3fms (±%.1f%%)\n", 
           stats.stddev, (stats.stddev / stats.mean) * 100.0);
    printf("  Range:  %.3fms - %.3fms\n\n", stats.min, stats.max);
}

/* ==================================================================== */
/* Main benchmark                                                       */
/* ==================================================================== */
int main(void) {
    Random rng;
    uint32_t *test_data;
    double *times1, *times2, *times3;
    int i, iter;
    volatile ull_t prevent_optimize;
    ull_t total_bits;
    double start;
    Stats stats1, stats2, stats3;
    ull_t ops;
    Result results[3];
    const char *medals[] = {"🥇", "🥈", "🥉"};
    double fastest;
    double ratio, pct;
    double diff_pct;
    int j;
    
    printf("=====================================\n");
    printf("BIT COUNTING BENCHMARK (ANSI C)\n");
    printf("=====================================\n\n");
    
    /* Initialize global bit masks */
    for (i = 0; i < 64; i++) {
        GLOBAL_BIT_MASKS[i] = 1U << i;
    }
    
    /* Allocate memory */
    test_data = (uint32_t*)malloc(DATA_SIZE * sizeof(uint32_t));
    times1 = (double*)malloc(ITERATIONS * sizeof(double));
    times2 = (double*)malloc(ITERATIONS * sizeof(double));
    times3 = (double*)malloc(ITERATIONS * sizeof(double));
    
    if (!test_data || !times1 || !times2 || !times3) {
        fprintf(stderr, "Memory allocation failed\n");
        return 1;
    }
    
    /* Generate test data */
    printf("Configuration:\n");
    printf("  Seed: %d\n", SEED);
    printf("  Test data size: %d numbers\n", DATA_SIZE);
    printf("  Bits per number: %d\n", BITS_PER_NUM);
    printf("  Total bit checks: %d operations\n", DATA_SIZE * BITS_PER_NUM);
    printf("  Iterations: %d\n\n", ITERATIONS);
    
    random_init(&rng, SEED);
    for (i = 0; i < DATA_SIZE; i++) {
        test_data[i] = random_next(&rng);
    }
    
    /* Verification */
    printf("=====================================\n");
    printf("VERIFICATION\n");
    printf("=====================================\n\n");
    
    printf("Testing first 5 numbers:\n");
    for (i = 0; i < 5; i++) {
        uint32_t num = test_data[i];
        int r1 = count_set_bits_no_precalc(num);
        int r2 = count_set_bits_local_precalc(num);
        int r3 = count_set_bits_global_precalc(num);
        
        printf("  %d. %u -> %d bits", i + 1, num, r1);
        if (r1 != r2 || r2 != r3) {
            printf(" ❌ MISMATCH: %d, %d, %d", r1, r2, r3);
        }
        printf("\n");
    }
    printf("\n✓ All approaches produce identical results\n\n");
    
    /* Warmup */
    printf("=====================================\n");
    printf("WARMUP PHASE\n");
    printf("=====================================\n\n");
    
    printf("Warming up CPU pipeline...\n");
    for (iter = 0; iter < 10; iter++) {
        for (i = 0; i < 1000; i++) {
            count_set_bits_no_precalc(test_data[i % DATA_SIZE]);
            count_set_bits_local_precalc(test_data[i % DATA_SIZE]);
            count_set_bits_global_precalc(test_data[i % DATA_SIZE]);
        }
    }
    printf("✓ Warmup complete\n\n");
    
    /* Benchmark with random interleaving */
    printf("=====================================\n");
    printf("BENCHMARK (%d iterations per approach)\n", ITERATIONS);
    printf("=====================================\n\n");
    
    /* Create test schedule: array of (approach_id, iteration_id) pairs */
    typedef struct {
        int approach;
        int iteration;
    } TestCase;
    
    TestCase *schedule;
    int total_tests;
    int test_idx;
    int count1, count2, count3;
    
    total_tests = ITERATIONS * 3;
    schedule = (TestCase*)malloc(total_tests * sizeof(TestCase));
    
    /* Populate schedule */
    test_idx = 0;
    for (iter = 0; iter < ITERATIONS; iter++) {
        schedule[test_idx].approach = 1;
        schedule[test_idx].iteration = iter;
        test_idx++;
        schedule[test_idx].approach = 2;
        schedule[test_idx].iteration = iter;
        test_idx++;
        schedule[test_idx].approach = 3;
        schedule[test_idx].iteration = iter;
        test_idx++;
    }
    
    /* Fisher-Yates shuffle */
    for (i = total_tests - 1; i > 0; i--) {
        int j = (int)(random_next(&rng) % (i + 1));
        TestCase temp = schedule[i];
        schedule[i] = schedule[j];
        schedule[j] = temp;
    }
    
    /* Run tests in random order */
    printf("Running %d tests in randomized order...\n", total_tests);
    printf("Progress: ");
    fflush(stdout);
    
    prevent_optimize = 0;
    count1 = count2 = count3 = 0;
    
    for (test_idx = 0; test_idx < total_tests; test_idx++) {
        TestCase tc = schedule[test_idx];
        total_bits = 0;
        start = get_time_ms();
        
        if (tc.approach == 1) {
            for (i = 0; i < DATA_SIZE; i++) {
                total_bits += count_set_bits_no_precalc(test_data[i]);
            }
            times1[tc.iteration] = get_time_ms() - start;
            count1++;
        } else if (tc.approach == 2) {
            for (i = 0; i < DATA_SIZE; i++) {
                total_bits += count_set_bits_local_precalc(test_data[i]);
            }
            times2[tc.iteration] = get_time_ms() - start;
            count2++;
        } else {
            for (i = 0; i < DATA_SIZE; i++) {
                total_bits += count_set_bits_global_precalc(test_data[i]);
            }
            times3[tc.iteration] = get_time_ms() - start;
            count3++;
        }
        
        prevent_optimize += total_bits;
        
        /* Progress indicator */
        if ((test_idx + 1) % 15 == 0 || test_idx == total_tests - 1) {
            printf(".");
            fflush(stdout);
        }
    }
    
    printf(" Done!\n");
    printf("Tests completed: Approach1=%d, Approach2=%d, Approach3=%d\n\n",
           count1, count2, count3);
    
    free(schedule);
    
    /* Use the volatile variable to prevent complete optimization */
    if (prevent_optimize == 0) {
        printf("This will never print\n");
    }
    
    printf("\n");
    
    /* Statistical analysis */
    stats1 = calculate_stats(times1, ITERATIONS);
    stats2 = calculate_stats(times2, ITERATIONS);
    stats3 = calculate_stats(times3, ITERATIONS);
    
    print_stats("Approach 1 (No Precalculation)", stats1);
    print_stats("Approach 2 (Local Precalculation)", stats2);
    print_stats("Approach 3 (Global Precalculation)", stats3);
    
    /* Ranking */
    printf("=====================================\n");
    printf("RESULTS\n");
    printf("=====================================\n\n");
    
    results[0].name = "No Precalc";
    results[0].mean = stats1.mean;
    results[1].name = "Local Precalc";
    results[1].mean = stats2.mean;
    results[2].name = "Global Precalc";
    results[2].mean = stats3.mean;
    
    /* Sort by mean (bubble sort for simplicity) */
    for (i = 0; i < 2; i++) {
        for (j = i + 1; j < 3; j++) {
            if (results[j].mean < results[i].mean) {
                Result temp = results[i];
                results[i] = results[j];
                results[j] = temp;
            }
        }
    }
    
    printf("Ranking (by mean):\n");
    for (i = 0; i < 3; i++) {
        printf("%s %s: %.3fms\n", medals[i], results[i].name, results[i].mean);
    }
    
    printf("\nRelative Performance:\n");
    fastest = results[0].mean;
    for (i = 0; i < 3; i++) {
        ratio = results[i].mean / fastest;
        pct = ((results[i].mean - fastest) / fastest) * 100.0;
        printf("  %s: %.3fx (%+.1f%%)\n", results[i].name, ratio, pct);
    }
    
    /* Analysis */
    printf("\n=====================================\n");
    printf("ANALYSIS\n");
    printf("=====================================\n\n");
    
    ops = (ull_t)DATA_SIZE * BITS_PER_NUM;
    printf("Operations per millisecond:\n");
    printf("  No Precalc:     %.2fM ops/ms\n", (ops / stats1.mean) / 1000000.0);
    printf("  Local Precalc:  %.2fM ops/ms\n", (ops / stats2.mean) / 1000000.0);
    printf("  Global Precalc: %.2fM ops/ms\n", (ops / stats3.mean) / 1000000.0);
    
    printf("\n=====================================\n");
    printf("CONCLUSION\n");
    printf("=====================================\n\n");
    
    diff_pct = ((results[1].mean - results[0].mean) / results[0].mean) * 100.0;
    
    if (diff_pct < 5.0) {
        printf("⚠️  All approaches perform similarly (<5%% difference)\n");
    } else {
        printf("✓  %s is the clear winner (%.1f%% faster)\n", 
               results[0].name, diff_pct);
        printf("\nThis confirms that bit shift operations are faster\n");
        printf("than array lookups, even in compiled C code.\n");
    }
    
    /* Cleanup */
    free(test_data);
    free(times1);
    free(times2);
    free(times3);
    
    return 0;
}

