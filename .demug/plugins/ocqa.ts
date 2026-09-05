import { type Plugin, tool } from "@demug-ai/plugin";
import { execSync } from "child_process";
import { resolve } from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
// Adjust path to point to the oc-qa-tester project root
const OCQA_ROOT = resolve(__dirname, "..", "..", "oc-qa-tester");

export const OcqaPlugin: Plugin = async (ctx) => {
  console.log("[OC-QA Plugin] Initializing...");

  return {
    tool: {
      ocqa_quick: tool({
        description: "Run quick smoke tests on a target URL (~1 min)",
        args: {
          baseUrl: { type: "string", description: "Target URL to test" },
          env: { type: "object", description: "Additional env vars", additionalProperties: { type: "string" } },
        },
        async execute(args) {
          try {
            const env = { ...process.env, BASE_URL: args.baseUrl, ...args.env };
            const output = execSync(`npx ocqa quick`, {
              cwd: OCQA_ROOT,
              env,
              encoding: "utf8",
              maxBuffer: 10 * 1024 * 1024,
            });
            return `OC-QA Quick Test Results:\n${output}`;
          } catch (e: any) {
            return `Error running quick tests: ${e.message}\n${e.stdout || ''}\n${e.stderr || ''}`;
          }
        },
      }),
      ocqa_full: tool({
        description: "Run all test suites on a target URL (~10 min)",
        args: {
          baseUrl: { type: "string", description: "Target URL to test" },
          env: { type: "object", description: "Additional env vars", additionalProperties: { type: "string" } },
        },
        async execute(args) {
          try {
            const env = { ...process.env, BASE_URL: args.baseUrl, ...args.env };
            const output = execSync(`npx ocqa full`, {
              cwd: OCQA_ROOT,
              env,
              encoding: "utf8",
              maxBuffer: 10 * 1024 * 1024,
            });
            return `OC-QA Full Test Results:\n${output}`;
          } catch (e: any) {
            return `Error running full tests: ${e.message}\n${e.stdout || ''}\n${e.stderr || ''}`;
          }
        },
      }),
      ocqa_frontend: tool({
        description: "Run frontend route-health tests",
        args: {
          baseUrl: { type: "string", description: "Target URL to test" },
          env: { type: "object", description: "Additional env vars", additionalProperties: { type: "string" } },
        },
        async execute(args) {
          try {
            const env = { ...process.env, BASE_URL: args.baseUrl, ...args.env };
            const output = execSync(`npx ocqa frontend`, {
              cwd: OCQA_ROOT,
              env,
              encoding: "utf8",
              maxBuffer: 10 * 1024 * 1024,
            });
            return `OC-QA Frontend Results:\n${output}`;
          } catch (e: any) {
            return `Error running frontend tests: ${e.message}\n${e.stdout || ''}\n${e.stderr || ''}`;
          }
        },
      }),
      ocqa_backend: tool({
        description: "Run backend auth tests",
        args: {
          baseUrl: { type: "string", description: "Target URL to test" },
          env: { type: "object", description: "Additional env vars", additionalProperties: { type: "string" } },
        },
        async execute(args) {
          try {
            const env = { ...process.env, BASE_URL: args.baseUrl, ...args.env };
            const output = execSync(`npx ocqa backend`, {
              cwd: OCQA_ROOT,
              env,
              encoding: "utf8",
              maxBuffer: 10 * 1024 * 1024,
            });
            return `OC-QA Backend Results:\n${output}`;
          } catch (e: any) {
            return `Error running backend tests: ${e.// message}\n${e.stdout || ''}\n${e.stderr || ''}`;
          }
        },
      }),
      ocqa_email: tool({
        description: "Run email E2E verification tests",
        args: {
          baseUrl: { type: "string", description: "Target URL to test" },
          env: { type: "object", description: "Additional env vars", additionalProperties: { type: "string" } },
        },
        async execute(args) {
          try {
            const env = { ...process.env, BASE_URL: args.baseUrl, ...args.env };
            const output = execSync(`npx ocqa email`, {
              cwd: OCQA_ROOT,
              env,
              encoding: "utf8",
              maxBuffer: 10 * 1024 * 1024,
            });
            return `OC-QA Email Results:\n${output}`;
          } catch (e: any) {
            return `Error running email tests: ${e.message}\n${e.stdout || ''}\n${e.stderr || ''}`;
          }
        },
      }),
      ocqa_perf: tool({
        description: "Run performance tests (Lighthouse metrics)",
        args: {
          baseUrl: { type: "string", description: "Target URL to test" },
          env: { type: "object", description: "Additional env vars", additionalProperties: { type: "string" } },
        },
        async execute(args) {
          try {
            const env = { ...process.env, BASE_URL: args.baseUrl, ...args.env };
            const output = execSync(`npx ocqa perf`, {
              cwd: OCQA_ROOT,
              env,
              encoding: "utf8",
              maxBuffer: 10 * 1024 * 1024,
            });
            return `OC-QA Performance Results:\n${output}`;
          } catch (e: any) {
            return `Error running performance tests: ${e.message}\n${e.stdout || ''}\n${e.stderr || ''}`;
          }
        },
      }),
      ocqa_pen: tool({
        description: "[OPT-IN] Run penetration tests (XSS + SQLi)",
        args: {
          baseUrl: { type: "string", description: "Target URL to test" },
          env: { type: "object", description: "Additional env vars", additionalProperties: { type: "string" } },
        },
        async execute(args) {
          try {
            const env = { ...process.env, BASE_URL: args.baseUrl, ...args.env };
            const output = execSync(`npx ocqa pen`, {
              cwd: OCQA_ROOT,
              env,
              encoding: "utf8",
              maxBuffer: 10 * 1024 * 1024,
            });
            return `OC-QA Penetration Results:\n${output}`;
          } catch (e: any) {
            return `Error running penetration tests: ${e.message}\n${e.stdout || ''}\n${e.stderr || ''}`;
          }
        },
      }),
    },
  };
};
