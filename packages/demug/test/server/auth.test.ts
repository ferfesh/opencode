import { afterEach, describe, expect, test } from "bun:test"
import { Option, Redacted } from "effect"
import { Flag } from "@demug-ai/core/flag/flag"
import { ServerAuth } from "../../src/server/auth"

const original = {
  DEMUG_SERVER_PASSWORD: Flag.DEMUG_SERVER_PASSWORD,
  DEMUG_SERVER_USERNAME: Flag.DEMUG_SERVER_USERNAME,
}

afterEach(() => {
  Flag.DEMUG_SERVER_PASSWORD = original.DEMUG_SERVER_PASSWORD
  Flag.DEMUG_SERVER_USERNAME = original.DEMUG_SERVER_USERNAME
})

describe("ServerAuth", () => {
  test("does not emit auth headers without a password", () => {
    Flag.DEMUG_SERVER_PASSWORD = undefined
    Flag.DEMUG_SERVER_USERNAME = "alice"

    expect(ServerAuth.header()).toBeUndefined()
    expect(ServerAuth.headers()).toBeUndefined()
  })

  test("defaults to the demug username", () => {
    Flag.DEMUG_SERVER_PASSWORD = "secret"
    Flag.DEMUG_SERVER_USERNAME = undefined

    expect(ServerAuth.headers()).toEqual({
      Authorization: `Basic ${Buffer.from("demug:secret").toString("base64")}`,
    })
  })

  test("uses the configured username", () => {
    Flag.DEMUG_SERVER_PASSWORD = "secret"
    Flag.DEMUG_SERVER_USERNAME = "alice"

    expect(ServerAuth.headers()).toEqual({
      Authorization: `Basic ${Buffer.from("alice:secret").toString("base64")}`,
    })
  })

  test("prefers explicit credentials", () => {
    Flag.DEMUG_SERVER_PASSWORD = "secret"
    Flag.DEMUG_SERVER_USERNAME = "alice"

    expect(ServerAuth.headers({ password: "cli-secret", username: "bob" })).toEqual({
      Authorization: `Basic ${Buffer.from("bob:cli-secret").toString("base64")}`,
    })
  })

  test("validates decoded credentials against effect config", () => {
    const config = { password: Option.some("secret"), username: "alice" }

    expect(ServerAuth.required(config)).toBe(true)
    expect(ServerAuth.authorized({ username: "alice", password: Redacted.make("secret") }, config)).toBe(true)
    expect(ServerAuth.authorized({ username: "demug", password: Redacted.make("secret") }, config)).toBe(false)
  })
})
