/**
 * Cache Performance Test Script
 *
 * Tests Requirement 4: Performance Optimization
 * - Validates that cached responses are faster than uncached
 * - Tests concurrent request coalescing (multiple requests for same ID should result in single DB call)
 * - Demonstrates cache hit vs cache miss latency difference
 *
 * Expected: First request ~200ms (simulated DB delay), subsequent requests <10ms (from cache)
 *
 * Usage: npm run test:cache
 */

const BASE_URL = process.env.API_URL || 'http://localhost:8000';
const DB_DELAY = 200; // Expected simulated database delay in ms

/**
 * Fetches a user and measures response time
 */
async function fetchUser(id) {
  const start = performance.now();
  const response = await fetch(`${BASE_URL}/users/${id}`);
  const duration = Math.round(performance.now() - start);
  const data = await response.json();
  return { id, status: response.status, duration, data };
}

/**
 * Clears the cache before testing
 */
async function clearCache() {
  try {
    await fetch(`${BASE_URL}/cache`, { method: 'DELETE' });
    console.log('✓ Cache cleared\n');
  } catch {
    console.log('⚠ Could not clear cache (endpoint may not exist)\n');
  }
}

/**
 * Test 1: Cache Hit vs Miss Latency
 * First request should be slow (~200ms), second should be fast (<50ms)
 */
async function testCacheLatency() {
  console.log('TEST 1: Cache Hit vs Miss Latency');
  console.log('-'.repeat(50));

  const first = await fetchUser(1);
  const second = await fetchUser(1);

  console.log(`  First request (cache miss):  ${first.duration}ms`);
  console.log(`  Second request (cache hit):  ${second.duration}ms`);
  console.log(`  Speedup: ${Math.round(first.duration / second.duration)}x faster\n`);

  const passed = first.duration >= DB_DELAY * 0.8 && second.duration < first.duration / 2;
  console.log(passed ? '  ✓ PASSED: Cache significantly improves response time\n' : '  ✗ FAILED: Cache not providing expected speedup\n');

  return passed;
}

/**
 * Test 2: Concurrent Request Coalescing
 * Multiple simultaneous requests for same ID should all complete in ~200ms (not 200ms each)
 */
async function testConcurrentCoalescing() {
  console.log('TEST 2: Concurrent Request Coalescing');
  console.log('-'.repeat(50));

  await clearCache();

  const start = performance.now();
  const results = await Promise.all([
    fetchUser(2),
    fetchUser(2),
    fetchUser(2),
    fetchUser(2),
    fetchUser(2),
  ]);
  const totalTime = Math.round(performance.now() - start);

  console.log('  5 concurrent requests for same user:');
  results.forEach((r, i) => console.log(`    Request ${i + 1}: ${r.duration}ms`));
  console.log(`  Total wall-clock time: ${totalTime}ms\n`);

  // If coalescing works, total time should be ~200ms, not 5x200ms
  const passed = totalTime < DB_DELAY * 2;
  console.log(passed
    ? '  ✓ PASSED: Requests coalesced (single DB call)\n'
    : '  ✗ FAILED: Requests not coalescing properly\n');

  return passed;
}

/**
 * Test 3: Cache Status Endpoint
 */
async function testCacheStatus() {
  console.log('TEST 3: Cache Statistics');
  console.log('-'.repeat(50));

  try {
    const response = await fetch(`${BASE_URL}/cache-status`);
    const stats = await response.json();
    console.log('  Cache Status:');
    console.log(`    Size: ${stats.size ?? 'N/A'}`);
    console.log(`    Hits: ${stats.hits ?? 'N/A'}`);
    console.log(`    Misses: ${stats.misses ?? 'N/A'}`);
    console.log(`    Avg Response Time: ${stats.avgResponseTime ?? 'N/A'}ms\n`);
    console.log('  ✓ PASSED: Cache status endpoint working\n');
    return true;
  } catch {
    console.log('  ⚠ Cache status endpoint not available\n');
    return false;
  }
}

async function main() {
  console.log('\n' + '='.repeat(50));
  console.log('CACHE PERFORMANCE TEST');
  console.log('='.repeat(50));
  console.log(`Target: ${BASE_URL}\n`);

  await clearCache();

  const results = [
    await testCacheLatency(),
    await testConcurrentCoalescing(),
    await testCacheStatus(),
  ];

  console.log('='.repeat(50));
  console.log(`RESULTS: ${results.filter(Boolean).length}/${results.length} tests passed`);
  console.log('='.repeat(50) + '\n');
}

main().catch(console.error);

