import { Context } from "effect"
import type { InstanceContext } from "@/project/instance-context"
import type { WorkspaceV2 } from "@demug-ai/core/workspace"

export const InstanceRef = Context.Reference<InstanceContext | undefined>("~demug/InstanceRef", {
  defaultValue: () => undefined,
})

export const WorkspaceRef = Context.Reference<WorkspaceV2.ID | undefined>("~demug/WorkspaceRef", {
  defaultValue: () => undefined,
})
