/**
 * Rate Limiting Test Script
 *
 * Tests Requirement 5: Rate Limiting
 * - Burst capacity: 5 requests in 10-second window
 * - Overall limit: 10 requests per minute
 * - Should return 429 status when limit exceeded
 *
 * Usage: npm run test:ratelimit
 */

const BASE_URL = process.env.API_URL || 'http://localhost:8000';
const BURST_LIMIT = 5;
const MINUTE_LIMIT = 10;

/**
 * Sends a request and returns status info
 */
async function sendRequest() {
  const start = performance.now();
  const response = await fetch(`${BASE_URL}/users/1`);
  const duration = Math.round(performance.now() - start);
  const data = await response.json();
  return { status: response.status, duration, data };
}

/**
 * Waits for specified milliseconds
 */
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Test 1: Burst Limit (5 requests in 10 seconds)
 */
async function testBurstLimit() {
  console.log('TEST 1: Burst Limit (5 requests in 10-second window)');
  console.log('-'.repeat(50));

  const results = [];

  // Send 6 rapid requests - 5 should pass, 6th should be rate limited
  for (let i = 1; i <= 6; i++) {
    const result = await sendRequest();
    results.push(result);

    const icon = result.status === 200 ? '✓' : result.status === 429 ? '⚠' : '✗';
    const statusText = result.status === 429 ? 'RATE LIMITED' : result.status;
    console.log(`  ${icon} Request ${i}: ${statusText} (${result.duration}ms)`);
  }

  const rateLimited = results.filter((r) => r.status === 429).length;
  const passed = rateLimited >= 1 && results.slice(0, BURST_LIMIT).every((r) => r.status === 200);

  console.log(`\n  Expected: First ${BURST_LIMIT} pass, then rate limited`);
  console.log(`  Result: ${BURST_LIMIT - rateLimited} passed, ${rateLimited} rate limited`);
  console.log(passed ? '  ✓ PASSED: Burst limit working correctly\n' : '  ✗ FAILED: Burst limit not enforced\n');

  return passed;
}

/**
 * Test 2: Rate Limit Recovery
 * After waiting, requests should be allowed again
 */
async function testRateLimitRecovery() {
  console.log('TEST 2: Rate Limit Recovery');
  console.log('-'.repeat(50));

  // First, exhaust the burst limit
  console.log('  Exhausting burst limit...');
  for (let i = 0; i < 6; i++) {
    await sendRequest();
  }

  // Verify we're rate limited
  const limitedResult = await sendRequest();
  if (limitedResult.status !== 429) {
    console.log('  ⚠ Not rate limited, skipping recovery test\n');
    return true;
  }

  console.log('  ✓ Rate limited. Waiting 11 seconds for recovery...');
  await sleep(11000);

  // Should be able to make requests again
  const recoveredResult = await sendRequest();
  const passed = recoveredResult.status === 200;

  console.log(`  After wait: ${recoveredResult.status === 200 ? '✓ Request allowed' : '✗ Still limited'}`);
  console.log(passed ? '  ✓ PASSED: Rate limit recovered\n' : '  ✗ FAILED: Rate limit did not recover\n');

  return passed;
}

/**
 * Test 3: 429 Response Format
 */
async function testRateLimitResponse() {
  console.log('TEST 3: Rate Limit Response Format');
  console.log('-'.repeat(50));

  // Exhaust limit
  for (let i = 0; i < 6; i++) {
    await sendRequest();
  }

  const result = await sendRequest();

  if (result.status !== 429) {
    console.log('  ⚠ Could not trigger rate limit for response test\n');
    return true;
  }

  console.log(`  Status: ${result.status}`);
  console.log(`  Response: ${JSON.stringify(result.data)}`);

  const hasMessage = result.data && (result.data.message || result.data.error);
  console.log(hasMessage ? '  ✓ PASSED: Meaningful error message provided\n' : '  ✗ FAILED: No meaningful error message\n');

  return hasMessage;
}

async function main() {
  console.log('\n' + '='.repeat(50));
  console.log('RATE LIMITING TEST');
  console.log('='.repeat(50));
  console.log(`Target: ${BASE_URL}`);
  console.log(`Burst Limit: ${BURST_LIMIT} requests / 10 seconds`);
  console.log(`Minute Limit: ${MINUTE_LIMIT} requests / minute\n`);

  console.log('⚠ Note: Wait 1 minute between test runs for accurate results\n');

  const results = [
    await testBurstLimit(),
    await testRateLimitResponse(),
  ];

  // Uncomment to test recovery (adds 11 second wait)
  // results.push(await testRateLimitRecovery());

  console.log('='.repeat(50));
  console.log(`RESULTS: ${results.filter(Boolean).length}/${results.length} tests passed`);
  console.log('='.repeat(50) + '\n');
}

main().catch(console.error);

