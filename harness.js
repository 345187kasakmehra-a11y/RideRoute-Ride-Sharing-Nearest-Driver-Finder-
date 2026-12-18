export class TestHarness {
  constructor() {
    this.suites = [];
    this.currentSuite = null;
    this.total = 0;
    this.passed = 0;
    this.failed = 0;
  }

  describe(name, fn) {
    const suite = { name, tests: [] };
    this.suites.push(suite);
    const prevSuite = this.currentSuite;
    this.currentSuite = suite;
    fn();
    this.currentSuite = prevSuite;
  }

  it(name, fn) {
    if (!this.currentSuite) {
      this.describe('Default Suite', () => this.it(name, fn));
      return;
    }
    this.currentSuite.tests.push({ name, fn });
  }

  assert(condition, message = 'Assertion failed') {
    if (!condition) {
      throw new Error(message);
    }
  }

  assertEqual(actual, expected, message = '') {
    if (actual !== expected) {
      throw new Error(`${message ? message + ' - ' : ''}Expected ${JSON.stringify(expected)} but got ${JSON.stringify(actual)}`);
    }
  }

  assertDeepEqual(actual, expected, message = '') {
    const a = JSON.stringify(actual);
    const b = JSON.stringify(expected);
    if (a !== b) {
      throw new Error(`${message ? message + ' - ' : ''}Expected ${b} but got ${a}`);
    }
  }

  assertAlmostEqual(actual, expected, tolerance = 0.01, message = '') {
    if (Math.abs(actual - expected) > tolerance) {
      throw new Error(`${message ? message + ' - ' : ''}Expected ~${expected} (+/-${tolerance}) but got ${actual}`);
    }
  }

  async run() {
    const results = [];
    this.total = 0;
    this.passed = 0;
    this.failed = 0;

    for (const suite of this.suites) {
      const suiteResult = { name: suite.name, tests: [] };
      for (const test of suite.tests) {
        this.total++;
        const testResult = { name: test.name, status: 'pass', error: null };
        try {
          await test.fn();
          this.passed++;
        } catch (err) {
          this.failed++;
          testResult.status = 'fail';
          testResult.error = err.message || String(err);
        }
        suiteResult.tests.push(testResult);
      }
      results.push(suiteResult);
    }

    return {
      total: this.total,
      passed: this.passed,
      failed: this.failed,
      suites: results
    };
  }
}

export const harness = new TestHarness();
export const describe = (name, fn) => harness.describe(name, fn);
export const it = (name, fn) => harness.it(name, fn);
export const assert = (c, m) => harness.assert(c, m);
export const assertEqual = (a, b, m) => harness.assertEqual(a, b, m);
export const assertDeepEqual = (a, b, m) => harness.assertDeepEqual(a, b, m);
export const assertAlmostEqual = (a, b, t, m) => harness.assertAlmostEqual(a, b, t, m);
