# OC-QA Tester Plugin

The official deMug plugin for comprehensive E2E testing. This plugin integrates a professional QA toolkit directly into your deMug AI agent, allowing it to profile websites and run categorized test suites.

## Features

- **Automatic Site Profiling:** Uses a built-in Spider to map the website's structure and find actual routes (e.g., finding `/auth/login` instead of guessing `/login`).
- **Categorized Testing:**
  - `ocqa_quick`: Smoke tests for critical paths.
  - `ocqa_frontend`: Route health and UI validation.
  - `ocqa_backend`: Authentication and RBAC checks.
  - `ocqa_email`: Full email verification cycles.
  - `ocqa_perf`: Performance metrics (LCP, FCP, etc.).
  - `ocqa_pen`: Security vectors (XSS, SQLi).

## Installation

### Via npm (Recommended)
Once published, you can install it using the deMug CLI:
```bash
demug plugin install oc-qa-tester-plugin
```

### Local Installation
1. Copy the `oc-qa-tester-plugin` folder to your `.demug/plugins/` directory.
2. Restart deMug.

## Usage

The plugin adds several tools to your AI agent. Simply ask the AI to run a specific test on a URL:

**Example:**
*"Run a quick QA test on http://localhost:3000"*
$\rightarrow$ The AI will call `ocqa_quick({ baseUrl: "http://localhost:3000" })`

## How it Works

1. **Profiling Phase:** When a tool is called, the plugin first runs a Spider to map the target site's routes.
2. **Route Mapping:** It updates a local `routes.json` with the actual paths found on the site.
3. **Execution Phase:** It runs the corresponding Playwright test suite using the mapped routes.
4. **Reporting:** It returns a detailed report including a Site Profile and the test results.

## Requirements

- Node.js 18+
- Playwright browsers (installed automatically via `npx playwright install chromium` if not present).

## License

MIT
