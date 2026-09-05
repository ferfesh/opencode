import { getComponentCatalogue } from "@opentui/solid/components"
import { registerSpinner } from "opentui-spinner/solid"

export function registerdeMugSpinner() {
  if (!getComponentCatalogue().spinner) registerSpinner()
}
