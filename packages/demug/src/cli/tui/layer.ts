import { run as runTui, type TuiInput } from "@demug-ai/tui"
import { Global } from "@demug-ai/core/global"
import { AppNodeBuilder } from "@demug-ai/core/effect/app-node-builder"
import { Effect } from "effect"

export function run(input: TuiInput) {
  return runTui(input).pipe(Effect.provide(AppNodeBuilder.build(Global.node)))
}
