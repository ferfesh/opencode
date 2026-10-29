import { Config } from "effect"

export function truthy(key: string) {
  const value = process.env[key]?.toLowerCase()
  return value === "true" || value === "1"
}

const copy = process.env["DEMUG_EXPERIMENTAL_DISABLE_COPY_ON_SELECT"]
const fff = process.env["DEMUG_DISABLE_FFF"]

function enabledByExperimental(key: string) {
  return process.env[key] === undefined ? truthy("DEMUG_EXPERIMENTAL") : truthy(key)
}

export const Flag = {
  OTEL_EXPORTER_OTLP_ENDPOINT: process.env["OTEL_EXPORTER_OTLP_ENDPOINT"],
  OTEL_EXPORTER_OTLP_HEADERS: process.env["OTEL_EXPORTER_OTLP_HEADERS"],

  DEMUG_AUTO_HEAP_SNAPSHOT: truthy("DEMUG_AUTO_HEAP_SNAPSHOT"),
  DEMUG_GIT_BASH_PATH: process.env["DEMUG_GIT_BASH_PATH"],
  DEMUG_CONFIG: process.env["DEMUG_CONFIG"],
  DEMUG_CONFIG_CONTENT: process.env["DEMUG_CONFIG_CONTENT"],
  DEMUG_DISABLE_AUTOUPDATE: truthy("DEMUG_DISABLE_AUTOUPDATE"),
  DEMUG_ALWAYS_NOTIFY_UPDATE: truthy("DEMUG_ALWAYS_NOTIFY_UPDATE"),
  DEMUG_DISABLE_PRUNE: truthy("DEMUG_DISABLE_PRUNE"),
  DEMUG_DISABLE_TERMINAL_TITLE: truthy("DEMUG_DISABLE_TERMINAL_TITLE"),
  DEMUG_SHOW_TTFD: truthy("DEMUG_SHOW_TTFD"),
  DEMUG_DISABLE_AUTOCOMPACT: truthy("DEMUG_DISABLE_AUTOCOMPACT"),
  DEMUG_DISABLE_MODELS_FETCH: truthy("DEMUG_DISABLE_MODELS_FETCH"),
  DEMUG_DISABLE_MOUSE: truthy("DEMUG_DISABLE_MOUSE"),
  DEMUG_FAKE_VCS: process.env["DEMUG_FAKE_VCS"],
  DEMUG_SERVER_PASSWORD: process.env["DEMUG_SERVER_PASSWORD"],
  DEMUG_SERVER_USERNAME: process.env["DEMUG_SERVER_USERNAME"],
  DEMUG_DISABLE_FFF: fff === undefined ? process.platform === "win32" : truthy("DEMUG_DISABLE_FFF"),

  // Experimental
  DEMUG_EXPERIMENTAL_FILEWATCHER: Config.boolean("DEMUG_EXPERIMENTAL_FILEWATCHER").pipe(
    Config.withDefault(false),
  ),
  DEMUG_EXPERIMENTAL_DISABLE_FILEWATCHER: Config.boolean("DEMUG_EXPERIMENTAL_DISABLE_FILEWATCHER").pipe(
    Config.withDefault(false),
  ),
  DEMUG_EXPERIMENTAL_DISABLE_COPY_ON_SELECT:
    copy === undefined ? process.platform === "win32" : truthy("DEMUG_EXPERIMENTAL_DISABLE_COPY_ON_SELECT"),
  DEMUG_MODELS_URL: process.env["DEMUG_MODELS_URL"],
  DEMUG_MODELS_PATH: process.env["DEMUG_MODELS_PATH"],
  DEMUG_DB: process.env["DEMUG_DB"],

  DEMUG_WORKSPACE_ID: process.env["DEMUG_WORKSPACE_ID"],
  DEMUG_EXPERIMENTAL_WORKSPACES: enabledByExperimental("DEMUG_EXPERIMENTAL_WORKSPACES"),

  // Evaluated at access time (not module load) because tests, the CLI, and
  // external tooling set these env vars at runtime.
  get DEMUG_DISABLE_PROJECT_CONFIG() {
    return truthy("DEMUG_DISABLE_PROJECT_CONFIG")
  },
  get DEMUG_EXPERIMENTAL_REFERENCES() {
    return enabledByExperimental("DEMUG_EXPERIMENTAL_REFERENCES")
  },
  get DEMUG_EXPERIMENTAL_SESSION_SWITCHING() {
    return enabledByExperimental("DEMUG_EXPERIMENTAL_SESSION_SWITCHING")
  },
  get DEMUG_EXPERIMENTAL_OUTPUT_TOKEN_MAX() {
    const value = parseInt(process.env["DEMUG_EXPERIMENTAL_OUTPUT_TOKEN_MAX"] ?? "", 10)
    return Number.isFinite(value) && value > 0 ? value : undefined
  },
  get DEMUG_TUI_CONFIG() {
    return process.env["DEMUG_TUI_CONFIG"]
  },
  get DEMUG_CONFIG_DIR() {
    return process.env["DEMUG_CONFIG_DIR"]
  },
  get DEMUG_PURE() {
    return truthy("DEMUG_PURE")
  },
  get DEMUG_PERMISSION() {
    return process.env["DEMUG_PERMISSION"]
  },
  get DEMUG_PLUGIN_META_FILE() {
    return process.env["DEMUG_PLUGIN_META_FILE"]
  },
  get DEMUG_CLIENT() {
    return process.env["DEMUG_CLIENT"] ?? "cli"
  },
}
