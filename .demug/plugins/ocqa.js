const { spawn } = require('child_process');
const { resolve } = require('path');
const { fileURLToPath } = require('url');
const { dirname } = require('path');

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..', '..', 'oc-qa-tester');

export const OcqaPlugin = async (ctx) => {
  console.log("[OC-QA Plugin] Initialized via JS");

  return {
    tool: {
      ocqa_quick: {
        description: "Run quick smoke tests on a target URL (~1 min)",
        args: {
          baseUrl: { type: "string", description: "Target URL to test" },
          env: { type: "object", description: "Additional env vars", additionalProperties: { type: "string" } },
        },
        execute: async (args) => {
          try {
            const env = { ...process.env, BASE_URL: args.baseUrl, ...args.env };
            const output = spawn.execSync(`npx ocqa quick`, {
              cwd: ROOT,
              env,
              encoding: "utf8",
              maxBuffer: 10 * 1024 * 1024,
            });
            return `OC-QA Quick Test Results:\n${output}`;
          } catch (e) {
            return `Error running quick tests: ${e.message}\n${e.stdout || ''}\n${e.stderr || ''}`;
          }
        },
      },
      ocqa_full: {
        description: "Run all test suites on a target URL (~10 min)",
        args: {
          baseUrl: { type: "string", description: "Target URL to test" },
          env: { type: "object", description: "Additional env vars", additionalProperties: { type: "string" } },
        },
        execute: async (args) => {
          try {
            const env = { ...process.env, BASE_URL: args.baseUrl, ...args.env };
            const output = spawn.execSync(`npx ocqa full`, {
              cwd: ROOT,
              env,
              encoding: "utf8",
              maxBuffer: 10 * 1024 * 1024,
            });
            return `OC-QA Full Test Results:\n${output}`;
          } catch (e) {
            return `Error running full tests: ${e.message}\n${e.stdout || ''}\n${e.stderr || ''}`;
          }
        },
      },
      ocqa_frontend: {
        description: "Run frontend route-health tests",
        args: {
          baseUrl: { type: "string", description: "Target URL to test" },
          env: { type: "object", description: "Additional env vars", additionalProperties: { type: "string" } },
        },
        execute: async (args) => {
          try {
            const env = { ...process.env, BASE_URL: args.baseUrl, ...args.env };
            const output = spawn.execSync(`npx ocqa frontend`, {
              cwd: ROOT,
              env,
              encoding: "utf8",
              maxBuffer: 10 * 1024 * 1024,
            });
            return `OC-QA Frontend Results:\n${output}`;
          } catch (e) {
            return `Error running frontend tests: ${e.message}\n${e.stdout || ''}\n${e.stderr || ''}`;
          }
        },
      },
      ocqa_backend: {
        description: "Run backend auth tests",
        args: {
          baseUrl: { type: "string", description: "Target URL to test" },
          env: { type: "object", description: "Additional env vars", additionalProperties: { type: "string" } },
        },
        execute: async (args) => {
          try {
            const env = { ...process.env, BASE_URL: args.baseUrl, ...args.env };
            const output = spawn.execSync(`npx ocqa backend`, {
              cwd: ROOT,
              env,
              encoding: "utf8",
              maxBuffer: 10 * 1024 * 1024,
            });
            return `OC-QA Backend Results:\n${output}`;
          } catch (e) {
            return `Error running backend tests: ${e.message}\n${e.stdout || ''}\n${e.stderr || ''}`;
          }
        },
      },
      ocqa_email: {
        description: "Run email E2E verification tests",
        args: {
          baseUrl: { type: "string", description: "Target URL to test" },
          env: { type: "object", description: "Additional env vars", additionalProperties: { type: "string" } },
        },
        execute: async (args) => {
          try {
            const env = { ...process.env, BASE_URL: args.baseUrl, ...args.env };
            const output = spawn.execSync(`npx ocqa email`, {
              cwd: ROOT,
              env,
              encoding: "utf8",
              maxBuffer: 10 * 1024 * 1024,
            });
            return `OC-QA Email Results:\n${output}`;
          } catch (e) {
            return `Error running email tests: ${e.message}\n${e.stdout || ''}\n${e.stderr || ''}`;
          }
        },
      }),
      ocqa_perf: {
        description: "Run performance tests (Lighthouse metrics)",
        args: {
          baseUrl: { type: "string", description: "Target URL to test" },
          env: { type: "object", description: "Additional env vars", additionalProperties: { type: "string" } },
        },
        execute: async (args) => {
          try {
            const env = { ...process.env, BASE_URL: args.baseUrl, ...args.env };
            const output = spawn.execSync(`npx ocqa perf`, {
              cwd: ROOT,
              env,
              encoding: "utf8",
              maxBuffer: 10 * 1024 * 1024,
            });
            return `OC-QA Performance Results:\n${output}`;
          } catch (e) {
            return `Error running performance tests: ${e.message}\n${e.stdout || ''}\n${e.stderr || ''}`;
          }
        },
      }),
      ocqa_pen: {
        description: "[OPT-IN] Run penetration tests (XSS + SQLi)",
        args: {
          baseUrl: { type: "string", description: "Target URL to test" },
          env: { type: "object", description: "Additional env vars", additionalProperties: { type: "string" } },
        },
        execute: async (args) => {
          try {
            const env = { ...process.env, BASE_URL: args.baseUrl, ...args.env };
            const output = spawn.execSync(`npx ocqa pen`, {
              cwd: ROOT,
              env,
              encoding: "utf8",
              maxBuffer: 10 * 1024 * 1024,
            });
            return `OC-QA Penetration Results:\n${output}`;
          } catch (e) {
            return `Error running penetration tests: ${e.message}\n${e.stdout || ''}\n${e.stderr || ''}`;
          }
        },
      },
    },
  };
};
