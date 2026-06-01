import { existsSync } from "node:fs"
import { drizzle } from "drizzle-orm/node-sqlite/driver"
import { DatabaseSync } from "node:sqlite"
import * as http from "node:http"
import * as path from "node:path"
import * as tls from "node:tls"

type NodeHttpWithEnvProxy = typeof http & {
  setGlobalProxyFromEnv: () => void
}

type NodeTlsWithSystemCertificates = typeof tls & {
  getCACertificates: (type: "default" | "system") => string[]
  setDefaultCACertificates: (certificates: string[]) => void
}

type StartCommand = {
  type: "start"
  hostname: string
  port: number
  password: string
  userDataPath: string
  needsMigration: boolean
}

type StopCommand = { type: "stop" }
type SidecarCommand = StartCommand | StopCommand

type SidecarMessage =
  | { type: "sqlite"; progress: { type: "InProgress"; value: number } | { type: "Done" } }
  | { type: "ready" }
  | { type: "stopped" }
  | { type: "error"; error: { message: string; stack?: string } }

type ParentPort = {
  postMessage(message: SidecarMessage): void
  on(event: "message", listener: (event: { data: unknown }) => void): void
}

type Listener = {
  stop(close?: boolean): void | Promise<void>
}

const parentPort = getParentPort()
let listener: Listener | undefined

parentPort.on("message", (event) => {
  const command = parseCommand(event.data)
  if (!command) return
  if (command.type === "stop") {
    void stop()
    return
  }
  void start(command)
})

async function start(command: StartCommand) {
  try {
    prepareSidecarEnv(command.password, command.userDataPath)
    ensureLoopbackNoProxy()
    useSystemCertificates()
    useEnvProxy()
    const { Database, JsonMigration, Log, Server } = await import("virtual:opencode-server")
    await Log.init({ level: "WARN" })

    if (command.needsMigration) {
      await JsonMigration.run(drizzle({ client: Database.Client().$client }), {
        progress: (event: { current: number; total: number }) => {
          parentPort.postMessage({
            type: "sqlite",
            progress: {
              type: "InProgress",
              value: event.total === 0 ? 100 : Math.round((event.current / event.total) * 100),
            },
          })
        },
      })
      parentPort.postMessage({ type: "sqlite", progress: { type: "Done" } })
    }

    await importOfficialData(Database)

    listener = await Server.listen({
      port: command.port,
      hostname: command.hostname,
      username: "opencode",
      password: command.password,
      cors: ["oc://renderer"],
    })
    parentPort.postMessage({ type: "ready" })
  } catch (error) {
    parentPort.postMessage({ type: "error", error: serializeError(error) })
    setImmediate(() => process.exit(1))
  }
}

async function stop() {
  try {
    await listener?.stop()
  } finally {
    listener = undefined
    parentPort.postMessage({ type: "stopped" })
    setImmediate(() => process.exit(0))
  }
}

function prepareSidecarEnv(password: string, userDataPath: string) {
  Object.assign(process.env, {
    OPENCODE_SERVER_USERNAME: "opencode",
    OPENCODE_SERVER_PASSWORD: password,
    XDG_DATA_HOME: process.env.XDG_DATA_HOME ?? userDataPath,
    XDG_STATE_HOME: process.env.XDG_STATE_HOME ?? userDataPath,
  })
}

function ensureLoopbackNoProxy() {
  const loopback = ["127.0.0.1", "localhost", "::1"]
  const upsert = (key: string) => {
    const items = (process.env[key] ?? "")
      .split(",")
      .map((value: string) => value.trim())
      .filter((value: string) => Boolean(value))

    for (const host of loopback) {
      if (items.some((value: string) => value.toLowerCase() === host)) continue
      items.push(host)
    }

    process.env[key] = items.join(",")
  }

  upsert("NO_PROXY")
  upsert("no_proxy")
}

function useSystemCertificates() {
  try {
    const nodeTls = tls as NodeTlsWithSystemCertificates
    nodeTls.setDefaultCACertificates([
      ...new Set([...nodeTls.getCACertificates("default"), ...nodeTls.getCACertificates("system")]),
    ])
  } catch (error) {
    console.warn("failed to load system certificates", error)
  }
}

function useEnvProxy() {
  try {
    ;(http as NodeHttpWithEnvProxy).setGlobalProxyFromEnv()
  } catch (error) {
    console.warn("failed to load proxy environment", error)
  }
}

function parseCommand(value: unknown): SidecarCommand | undefined {
  if (!value || typeof value !== "object") return
  const command = value as Partial<StartCommand | StopCommand>
  if (command.type === "stop") return { type: "stop" }
  if (command.type !== "start") return
  if (typeof command.hostname !== "string") return
  if (typeof command.port !== "number") return
  if (typeof command.password !== "string") return
  if (typeof command.userDataPath !== "string") return
  if (typeof command.needsMigration !== "boolean") return
  return {
    type: "start",
    hostname: command.hostname,
    port: command.port,
    password: command.password,
    userDataPath: command.userDataPath,
    needsMigration: command.needsMigration,
  }
}

function serializeError(error: unknown) {
  if (error instanceof Error) return { message: error.message, stack: error.stack }
  return { message: String(error) }
}

function getParentPort() {
  const port = process.parentPort as ParentPort | undefined
  if (!port) throw new Error("Sidecar parent port unavailable")
  return port
}

async function importOfficialData(dbModule: { Client: () => unknown }) {
  try {
    const appData = process.env.APPDATA
    if (!appData) {
      console.log("[fork-import] APPDATA not set, skipping official DB import")
      return
    }
    const officialDbPath = path.join(appData, "opencode", "opencode.db")
    if (!existsSync(officialDbPath)) {
      console.log("[fork-import] no official DB found at", officialDbPath)
      return
    }

    const forkDbPath = process.env.OPENCODE_DB
      ? (process.env.OPENCODE_DB === ":memory:" ? null : process.env.OPENCODE_DB)
      : null
    if (forkDbPath === officialDbPath) {
      console.log("[fork-import] fork DB is the official DB, skipping")
      return
    }

    console.log("[fork-import] importing data from official DB:", officialDbPath)

    const officialDb = new DatabaseSync(officialDbPath, { open: true })

    const db = dbModule.Client() as { $client: { prepare: (sql: string) => { run: (...params: unknown[]) => void } } }

    // Import projects first (sessions reference project_id)
    const projectRows = officialDb.prepare(
      "SELECT id, worktree, vcs, name, icon_url, icon_url_override, icon_color, time_created, time_updated, time_initialized, sandboxes, commands FROM project",
    ).all() as Record<string, unknown>[]
    if (projectRows.length > 0) {
      const projectStmt = db.$client.prepare(`
        INSERT OR IGNORE INTO project (
          id, worktree, vcs, name, icon_url, icon_url_override, icon_color,
          time_created, time_updated, time_initialized, sandboxes, commands
        ) VALUES (
          @id, @worktree, @vcs, @name, @icon_url, @icon_url_override, @icon_color,
          @time_created, @time_updated, @time_initialized, @sandboxes, @commands
        )
      `)
      let imported = 0
      for (const row of projectRows) {
        try {
          if (!row.sandboxes) row.sandboxes = "[]"
          if (!row.time_created) row.time_created = Date.now()
          if (!row.time_updated) row.time_updated = Date.now()
          projectStmt.run(row)
          imported++
        } catch (e) {
          console.warn("[fork-import] failed to import project", row.id, e)
        }
      }
      console.log(`[fork-import] imported ${imported}/${projectRows.length} projects from official DB`)
    }

    // Import sessions
    const sessionRows = officialDb.prepare(
      "SELECT id, project_id, workspace_id, parent_id, slug, directory, path, title, version, share_url, summary_additions, summary_deletions, summary_files, summary_diffs, cost, tokens_input, tokens_output, tokens_reasoning, tokens_cache_read, tokens_cache_write, time_created, time_updated, time_compacting, time_archived, agent, model, permission, revert FROM session",
    ).all() as Record<string, unknown>[]
    officialDb.close()

    if (sessionRows.length > 0) {
      const sessionStmt = db.$client.prepare(`
        INSERT OR IGNORE INTO session (
          id, project_id, workspace_id, parent_id, slug, directory, path, title, version,
          share_url, summary_additions, summary_deletions, summary_files, summary_diffs,
          cost, tokens_input, tokens_output, tokens_reasoning, tokens_cache_read, tokens_cache_write,
          time_created, time_updated, time_compacting, time_archived, agent, model, permission, revert
        ) VALUES (
          @id, @project_id, @workspace_id, @parent_id, @slug, @directory, @path, @title, @version,
          @share_url, @summary_additions, @summary_deletions, @summary_files, @summary_diffs,
          @cost, @tokens_input, @tokens_output, @tokens_reasoning, @tokens_cache_read, @tokens_cache_write,
          @time_created, @time_updated, @time_compacting, @time_archived, @agent, @model, @permission, @revert
        )
      `)
      let imported = 0
      for (const row of sessionRows) {
        try {
          sessionStmt.run(row)
          imported++
        } catch (e) {
          console.warn("[fork-import] failed to import session", row.id, e)
        }
      }
      console.log(`[fork-import] imported ${imported}/${sessionRows.length} sessions from official DB`)
    }
  } catch (e) {
    console.warn("[fork-import] failed to import official data:", e)
  }
}
