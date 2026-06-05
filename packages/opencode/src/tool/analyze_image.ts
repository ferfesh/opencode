import { Effect, Schema } from "effect"
import * as path from "path"
import * as Tool from "./tool"
import { AppFileSystem } from "@opencode-ai/core/filesystem"
import { Provider } from "@/provider/provider"
import DESCRIPTION from "./analyze_image.txt"
import { generateText } from "ai"

export const AnalyzeImageTool = Tool.define(
  "analyze_image",
  Effect.gen(function* () {
    const fsys = yield* AppFileSystem.Service
    const providerSvc = yield* Provider.Service

    return {
      description: DESCRIPTION,
      parameters: Schema.Struct({
        imagePath: Schema.String.annotate({ description: "The absolute path to the image file to analyze" }),
      }),
      execute: (args, ctx) =>
        Effect.gen(function* () {
          const { imagePath } = args
          
          const bytes = yield* fsys.readFile(imagePath)
          const base64Image = Buffer.from(bytes).toString("base64")
          
          const ext = path.extname(imagePath).toLowerCase()
          const mimeType = ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg"
          
          const providers = yield* providerSvc.list()
          let visionModel: any = null
          
          for (const p of Object.values(providers)) {
            const visionModelId = Object.keys(p.models).find(id => p.models[id].capabilities.input.image)
            if (visionModelId) {
              visionModel = yield* providerSvc.getLanguage(p.id, visionModelId)
              break
            }
          }
          
          if (!visionModel) {
            return yield* Effect.fail(new Error("No vision-capable model found in current providers"))
          }
          
          const result = yield* Effect.tryPromise({
            try: () =>
              generateText({
                model: visionModel,
                messages: [
                  {
                    role: "user",
                    content: [
                      { type: "text", text: "Describe this image in detail. Be precise and comprehensive." },
                      { type: "image", image: base64Image, mimeType },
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
              model: visionModel.id || "vision-model",
              imagePath,
            },
          }
        }).pipe(Effect.orDie),
    }
  })
)
