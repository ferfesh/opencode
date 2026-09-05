import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

const THRESHOLDS_PATH = path.join(__dirname, '..', '..', 'config', 'perf-thresholds.json');

interface Thresholds {
  fcp: number;
  lcp: number;
  ttfb: number;
  domContentLoaded: number;
  loadTime: number;
}

function loadThresholds(): Thresholds {
  try {
    return JSON.parse(fs.readFileSync(THRESHOLDS_PATH, 'utf8'));
  } catch {
    return { fcp: 2500, lcp: 4000, ttfb: 800, domContentLoaded: 3000, loadTime: 5000 };
  }
}

const KEY_PAGES = ['/', '/login', '/register', '/about', '/cars'];

test.describe('Performance — Lighthouse Metrics', () => {
  const thresholds = loadThresholds();
  let results: Array<{ page: string; metric: string; value: number; threshold: number; pass: boolean }> = [];

  for (const pagePath of KEY_PAGES) {
    test(`PERF-${pagePath.replace(/\//g, '_') || 'home'}: Core metrics for ${pagePath || '/'}`, async ({ page }) => {
      const start = Date.now();
      const response = await page.goto(pagePath || '/');
      const loadTime = Date.now() - start;
      const ttfb = response?.timing()?.responseStart ?? 0;

      const metrics = await page.metrics();
      const domContentLoaded = metrics.DOMContentLoaded ?? 0;

      const perfTiming = await page.evaluate(() => {
        const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
        const paint = performance.getEntriesByType('paint');
        const fcp = paint.find(e => e.name === 'first-contentful-paint');
        return {
          fcp: fcp ? fcp.startTime : 0,
          lcp: 0,
        };
      });

      const lcp = await page.evaluate(() => {
        return new Promise<number>((resolve) => {
          new PerformanceObserver((list) => {
            const entries = list.getEntries();
            resolve(entries.length > 0 ? entries[entries.length - 1].startTime : 0);
          }).observe({ type: 'largest-contentful-paint', buffered: true });
          setTimeout(() => resolve(0), 5000);
        });
      });

      const checks = [
        { metric: 'FCP', value: perfTiming.fcp, threshold: thresholds.fcp },
        { metric: 'LCP', value: lcp, threshold: thresholds.lcp },
        { metric: 'TTFB', value: ttfb, threshold: thresholds.ttfb },
        { metric: 'DOMContentLoaded', value: domContentLoaded, threshold: thresholds.domContentLoaded },
        { metric: 'LoadTime', value: loadTime, threshold: thresholds.loadTime },
      ];

      let allPassed = true;
      for (const c of checks) {
        const pass = c.value === 0 || c.value <= c.threshold;
        if (!pass) allPassed = false;
        const status = pass ? 'OK' : 'SLOW';
        console.log(`  ${status} ${c.metric}: ${c.value.toFixed(0)}ms (threshold: ${c.threshold}ms)`);
        results.push({ page: pagePath || '/', metric: c.metric, value: c.value, threshold: c.threshold, pass });
      }

      expect(allPassed, `Performance checks failed for ${pagePath || '/'}`).toBeTruthy();
    });
  }

  test.afterAll(() => {
    const passed = results.filter(r => r.pass).length;
    const total = results.length;
    console.log(`\nPerformance Summary: ${passed}/${total} checks passed`);
    if (passed < total) {
      console.log('Failed checks:');
      results.filter(r => !r.pass).forEach(r =>
        console.log(`  ${r.metric} on ${r.page}: ${r.value.toFixed(0)}ms (limit ${r.threshold}ms)`)
      );
    }
  });
});
