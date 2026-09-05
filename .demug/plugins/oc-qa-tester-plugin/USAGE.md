# Usage Guide / دليل الاستخدام

## For AI Agents / للوكلاء الذكيين

The plugin provides 7 specific tools. The AI should use them by providing a `baseUrl`.

### Available Tools / الأدوات المتاحة:

1. `ocqa_quick`: Quick smoke tests. / اختبارات سريعة للمسارات الأساسية.
2. `ocqa_full`: Complete test suite. / تشغيل جميع الاختبارات الشاملة.
3. `ocqa_frontend`: UI and route health. / اختبار الواجهة وصحة المسارات.
4. `ocqa_backend`: Auth and Permissions. / اختبار المصادقة والصلاحيات.
5. `ocqa_email`: Email verification flow. / اختبار دورة التحقق من البريد.
6. `ocqa_perf`: Performance metrics. / قياس أداء الموقع (Lighthouse).
7. `ocqa_pen`: Security vectors. / اختبارات الاختراق (XSS, SQLi).

---

## For Developers / للمطورين

### Manual Execution / التشغيل اليدوي
You can run tests from the terminal using the CLI:
```bash
# Quick tests
npx ocqa quick --url http://localhost:3000

# Full tests
npx ocqa full --url http://localhost:3000
```

### Configuration / الإعدادات
The plugin uses `playwright.config.base.ts` for core settings and `config/routes.json` for site mapping. 

- **Routes Mapping:** The `route-spider.js` automatically populates `routes.json` by analyzing the `baseUrl`.
- **Environment Variables:** You can pass a `env` object to any tool to override credentials:
  ```json
  {
    "baseUrl": "http://localhost:3000",
    "env": { "ADMIN_EMAIL": "admin@test.com", "ADMIN_PASSWORD": "password123" }
  }
  ```

### Troubleshooting / حل المشكلات
If you see "Playwright not installed", run:
```bash
npx playwright install chromium
```
