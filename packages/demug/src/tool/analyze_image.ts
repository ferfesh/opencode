import { Effect, Schema } from "effect"
import * as path from "path"
import * as Tool from "./tool"
import { FSUtil } from "@demug-ai/core/fs-util"
import { ModelV2 } from "@demug-ai/core/model"
import { Provider } from "@/provider/provider"
import DESCRIPTION from "./analyze_image.txt"
import { generateText } from "ai"

export const Parameters = Schema.Struct({
  imagePath: Schema.String.annotate({ description: "The absolute path to the image file to analyze" }),
})

export const AnalyzeImageTool = Tool.define(
  "analyze_image",
  Effect.gen(function* () {
    // FSUtil is global (already a ToolRegistry dep); the location-scoped
    // @demug/v2/FileSystem is not available while the registry layer builds.
    const fs = yield* FSUtil.Service
    const providerSvc = yield* Provider.Service

    return {
      description: DESCRIPTION,
      parameters: Parameters,
      execute: (params: Schema.Schema.Type<typeof Parameters>) =>
        Effect.gen(function* () {
          const bytes = yield* fs.readFile(params.imagePath)
          const base64Image = Buffer.from(bytes).toString("base64")

          const ext = path.extname(params.imagePath).toLowerCase()
          const mimeType = ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg"

          const providers = yield* providerSvc.list()
          const visionModel = yield* Effect.gen(function* () {
            for (const provider of Object.values(providers)) {
              const modelID = Object.keys(provider.models).find((id) => provider.models[id].capabilities.input.image)
              if (!modelID) continue
              const model = yield* providerSvc.getModel(provider.id, ModelV2.ID.make(modelID))
              return yield* providerSvc.getLanguage(model)
            }
            return yield* Effect.fail(new Error("No vision-capable model found in current providers"))
          })

          const result = yield* Effect.tryPromise({
            try: () =>
              generateText({
                model: visionModel,
                messages: [
                  {
                    role: "user",
                    content: [
                      { type: "text", text: "Describe this image in detail. Be precise and comprehensive." },
                      { type: "image", image: base64Image, mediaType: mimeType },
                    ],
                  },
                ],
              }),
            catch: (err) => new Error(`Vision model failed: ${err}`),
          })

          return {
            title: "Image Analysis",
            output: result.text,
            metadata: {
              model: visionModel.modelId,
              imagePath: params.imagePath,
            },
          }
        }).pipe(Effect.orDie),
    }
  }),
)
