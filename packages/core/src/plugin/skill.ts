/// <reference path="../markdown.d.ts" />

export * as SkillPlugin from "./skill"

import { Effect } from "effect"
import { PluginV2 } from "../plugin"
import { AbsolutePath } from "../schema"
import { SkillV2 } from "../skill"
import customizeOpencodeContent from "./skill/customize-opencode.md" with { type: "text" }
import surgicalEditingContent from "./skill/surgical-editing.md" with { type: "text" }
import projectInitContent from "./skill/project-init.md" with { type: "text" }

export const CustomizeOpencodeContent = customizeOpencodeContent
export const SurgicalEditingContent = surgicalEditingContent
export const ProjectInitContent = projectInitContent

export const Plugin = PluginV2.define({
  id: PluginV2.ID.make("skill"),
  effect: Effect.gen(function* () {
    const skill = yield* SkillV2.Service
    const transform = yield* skill.transform()

    yield* transform((editor) => {
      editor.source(
        new SkillV2.EmbeddedSource({
          type: "embedded",
          skill: new SkillV2.Info({
            name: "customize-opencode",
            description:
              "Use ONLY when the user is editing or creating opencode's own configuration: opencode.json, opencode.jsonc, files under .opencode/, or files under ~/.config/opencode/. Also use when creating or fixing opencode agents, subagents, skills, plugins, MCP servers, or permission rules. Do not use for the user's own application code, or for any project that is not configuring opencode itself.",
            location: AbsolutePath.make("/builtin/customize-opencode.md"),
            content: CustomizeOpencodeContent,
          }),
        }),
      )
      editor.source(
        new SkillV2.EmbeddedSource({
          type: "embedded",
          skill: new SkillV2.Info({
            name: "surgical-editing",
            description:
              "Surgical Editing Protocol - Read-only chat mode with strict edit permission control. / بروتوكول التعديل الجراحي - وضع محادثة للقراءة فقط مع تحكم صارم بصلاحيات التعديل",
            location: AbsolutePath.make("/builtin/surgical-editing.md"),
            content: SurgicalEditingContent,
          }),
        }),
      )
      editor.source(
        new SkillV2.EmbeddedSource({
          type: "embedded",
          skill: new SkillV2.Info({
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
