import { registerCustomTheme } from "@pierre/diffs"
import { deMugTheme } from "./marked-theme"

let registered = false

export function registerdeMugTheme() {
  if (registered) return
  registered = true
  registerCustomTheme("deMug", () => Promise.resolve(deMugTheme))
}
