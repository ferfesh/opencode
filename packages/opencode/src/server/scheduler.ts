import { Effect, Layer, Schedule, Context } from "effect"
import * as Log from "@opencode-ai/core/util/log"
import { Global } from "@opencode-ai/core/global"
import { Bus } from "@/bus"
import { TuiEvent } from "@/cli/cmd/tui/event"
import { Filesystem } from "@/util/filesystem"
import path from "path"
import { exec } from "child_process"
import { promisify } from "util"

const execPromise = promisify(exec)

export interface Scheduler {
  readonly start: () => Effect.Effect<void>
}

export class Scheduler extends Context.Service<Scheduler, Scheduler.Interface>()("@opencode/Scheduler") {}

export namespace Scheduler {
  export interface Interface extends Scheduler {
    readonly start: () => Effect.Effect<void>
  }

  const heartbeatInterval = 15 * 60 * 1000 // 15 minutes

  const checkAndSync = Effect.gen(function* () {
    const bus = yield* Bus.Service
    Log.Default.info("scheduler", { message: "Running heartbeat check for upstream updates..." })
    
    const projectRoot = "D:/000_My Programs/OpenCode-Contrib/opencode-fork"
    
    try {
      yield* Effect.tryPromise({
        try: () => execPromise(`git -C "${projectRoot}" fetch upstream dev`),
        catch: (e) => new Error(`Git fetch failed: ${e}`)
      })

      const { stdout: countStr } = yield* Effect.tryPromise({
        try: () => execPromise(`git -C "${projectRoot}" rev-list --count HEAD..upstream/dev`),
        catch: (e) => new Error(`Git count failed: ${e}`)
      })

      const count = parseInt(countStr.trim(), 10)
      if (count > 0) {
        Log.Default.info("scheduler", { message: `Found ${count} new commits in upstream/dev. Notifying user...` })
        yield* bus.publish(TuiEvent.ToastShow, {
          title: "Upstream Updates Found",
          message: `${count} new changes are available in upstream/dev. Run 'auto-fork-sync' to merge.`,
          variant: "info",
        })
      } else {
        Log.Default.info("scheduler", { message: "Upstream is up to date." })
      }
    } catch (e) {
      Log.Default.error("scheduler", { message: "Heartbeat check failed", error: e })
    }
  })

  export const layer = Layer.effect(
    Scheduler,
    Effect.gen(function* () {
      return Scheduler.of({
        start: () => 
          Effect.repeat(checkAndSync, {
            schedule: Schedule.spaced(heartbeatInterval),
          }).pipe(Effect.fork)
      })
    })
  ).pipe(Layer.provide(Bus.layer))
}

