/// <reference path="../markdown.d.ts" />

export * as SkillPlugin from "./skill"

import { define } from "./internal"
import { Effect } from "effect"
import { AbsolutePath } from "../schema"
import { SkillV2 } from "../skill"
import customizeDemugContent from "./skill/customize-demug.md" with { type: "text" }
import surgicalEditingContent from "./skill/surgical-editing.md" with { type: "text" }
import projectInitContent from "./skill/project-init.md" with { type: "text" }

export const CustomizeDemugContent = customizeDemugContent
export const SurgicalEditingContent = surgicalEditingContent
export const ProjectInitContent = projectInitContent

export const Plugin = define({
  id: "skill",
  effect: Effect.fn(function* (ctx) {
    yield* ctx.skill.transform((draft) => {
      draft.source(
        SkillV2.EmbeddedSource.make({
          type: "embedded",
          skill: SkillV2.Info.make({
            name: "customize-demug",
            description:
              "Use ONLY when the user is editing or creating demug's own configuration: demug.json, demug.jsonc, files under .demug/, or files under ~/.config/demug/. Also use when creating or fixing demug agents, subagents, commands, skills, plugins, MCP servers, or permission rules. Do not use for the user's own application code, or for any project that is not configuring demug itself.",
            location: AbsolutePath.make("/builtin/customize-demug.md"),
            content: CustomizeDemugContent,
          }),
        }),
      )
      draft.source(
        SkillV2.EmbeddedSource.make({
          type: "embedded",
          skill: SkillV2.Info.make({
            name: "surgical-editing",
            description:
              "Surgical Editing Protocol - Read-only chat mode with strict edit permission control. / بروتوكول التعديل الجراحي - وضع محادثة للقراءة فقط مع تحكم صارم بصلاحيات التعديل",
            location: AbsolutePath.make("/builtin/surgical-editing.md"),
            content: SurgicalEditingContent,
          }),
        }),
      )
      draft.source(
        SkillV2.EmbeddedSource.make({
          type: "embedded",
          skill: SkillV2.Info.make({
            name: "project-init",
            description:
              "Project Init Protocol - Structured project bootstrapping with mandatory planning. / بروتوكول تهيئة المشاريع - تخطيط منظم للمشاريع الجديدة",
            location: AbsolutePath.make("/builtin/project-init.md"),
            content: ProjectInitContent,
          }),
        }),
      )
    })
  }),
})
