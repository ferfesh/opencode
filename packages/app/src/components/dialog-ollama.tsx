import { ButtonV2 } from "@demug-ai/ui/v2/button-v2"
import { DialogBody, DialogHeader, DialogTitle, DialogV2 } from "@demug-ai/ui/v2/dialog-v2"
import { Tag } from "@demug-ai/ui/v2/badge-v2"
import { useDialog } from "@demug-ai/ui/context/dialog"
import { type Component, createResource, createSignal, For, Show } from "solid-js"
import { ExternalLink } from "@/components/external-link"
import { showToast } from "@/utils/toast"
import { useLanguage } from "@/context/language"
import { useServerSDK } from "@/context/server-sdk"
import { useServerSync } from "@/context/server-sync"

const PROVIDER_ID = "ollama"
const BASE_URL = "http://localhost:11434/v1"
const DUMMY_KEY = "ollama"
const DEFAULT_MODEL = "qwen3:8b"

const SUGGESTED = ["qwen3:8b", "qwen3-coder:30b", "gpt-oss:20b", "devstral-small:24b"]

type DetectResult = { status: "found" | "empty" | "unavailable"; models: string[] }

async function detectOllama(): Promise<DetectResult> {
  for (const host of ["localhost", "127.0.0.1"]) {
    try {
      const response = await fetch(`http://${host}:11434/api/tags`, { signal: AbortSignal.timeout(3000) })
      if (!response.ok) continue
      const models = extractModels(await response.json())
      return { status: models.length > 0 ? "found" : "empty", models }
    } catch {
      // Try the next host, then fall through to unavailable.
    }
  }
  return { status: "unavailable", models: [] }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function extractModels(data: unknown): string[] {
  if (!isObject(data)) return []
  const models = data.models
  if (!Array.isArray(models)) return []
  return models.filter(isObject).flatMap((item) => {
    const value = typeof item.name === "string" ? item.name : typeof item.model === "string" ? item.model : undefined
    return value ? [value] : []
  })
}

export const DialogOllama: Component = () => {
  const dialog = useDialog()
  const language = useLanguage()
  const serverSDK = useServerSDK()
  const serverSync = useServerSync()
  const [pending, setPending] = createSignal(false)
  const [result, { refetch }] = createResource(detectOllama)

  const add = async (models: string[]) => {
    if (pending()) return
    if ((await serverSDK().protocol) !== "v1") {
      showToast({ title: language.t("common.requestFailed"), description: language.t("ollama.unavailable") })
      return
    }
    const selected = models.length > 0 ? models : [DEFAULT_MODEL]
    setPending(true)
    await serverSDK()
      .client.auth.set({ providerID: PROVIDER_ID, auth: { type: "api", key: DUMMY_KEY } })
      .catch(() => undefined)
    const disabled = (serverSync().data.config.disabled_providers ?? []).filter((id) => id !== PROVIDER_ID)
    await serverSync()
      .updateConfig({
        provider: {
          [PROVIDER_ID]: {
            npm: "@ai-sdk/openai-compatible",
            name: "Ollama",
            options: { baseURL: BASE_URL },
            models: Object.fromEntries(selected.map((id) => [id, { name: id }])),
          },
        },
        disabled_providers: disabled,
      })
      .then(async () => {
        await serverSync().refreshProviders().catch(() => undefined)
        dialog.close()
        showToast({
          variant: "success",
          icon: "circle-check",
          title: language.t("provider.connect.toast.connected.title", { provider: "Ollama" }),
          description: language.t("provider.connect.toast.connected.description", { provider: "Ollama" }),
        })
      })
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : String(err)
        showToast({ title: language.t("common.requestFailed"), description: message })
      })
      .finally(() => setPending(false))
  }

  function Guidance() {
    return (
      <div class="flex flex-col gap-3 text-[13px] leading-5 text-v2-text-text-muted">
        <p>{language.t("ollama.notfound.body")}</p>
        <div class="flex flex-col gap-1">
          <div>
            {language.t("ollama.notfound.install")}
            <ExternalLink
              href="https://ollama.com/download"
              class="ml-1 text-[12px] focus-visible:rounded-xs focus-visible:outline-2 focus-visible:outline-v2-border-border-focus"
            >
              {language.t("ollama.install")}
            </ExternalLink>
          </div>
          <code class="rounded bg-v2-background-bg-subtle px-2 py-1 text-[12px] text-v2-text-text-base">
            ollama serve
          </code>
        </div>
        <div class="flex flex-col gap-1">
          <div>{language.t("ollama.step.pull")}</div>
          <code class="rounded bg-v2-background-bg-subtle px-2 py-1 text-[12px] text-v2-text-text-base">
            {language.t("ollama.pullcommand", { model: DEFAULT_MODEL })}
          </code>
        </div>
      </div>
    )
  }

  function Suggested() {
    return (
      <div class="flex flex-col gap-1">
        <div class="text-[12px] font-[530] uppercase tracking-wide text-v2-text-text-muted">
          {language.t("ollama.suggested")}
        </div>
        <div class="flex flex-col gap-1">
          <For each={SUGGESTED}>
            {(model) => (
              <code class="rounded bg-v2-background-bg-subtle px-2 py-1 text-[12px] text-v2-text-text-base">
                {language.t("ollama.pullcommand", { model })}
              </code>
            )}
          </For>
        </div>
      </div>
    )
  }

  return (
    <DialogV2
      containerClass="!h-[min(calc(100vh_-_16px),560px)] !w-[min(calc(100vw_-_16px),560px)]"
      class="[font-family:var(--v2-font-family-sans)] [&_[data-slot=dialog-header]]:!px-5 [&_[data-slot=dialog-header-title]]:!text-[15px] [&_[data-slot=dialog-header-title]]:!tracking-[-0.13px]"
    >
      <DialogHeader closeLabel={language.t("common.close")}>
        <DialogTitle>{language.t("ollama.title")}</DialogTitle>
      </DialogHeader>
      <DialogBody class="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        <div class="flex flex-col gap-4 text-[13px] leading-5">
          <p class="text-v2-text-text-muted">{language.t("ollama.subtitle")}</p>

          <Show when={!result.loading && result()}>
            {(value) => (
              <Show when={value().status !== "unavailable"}>
                <div class="flex items-center gap-2">
                  <Tag>{language.t("ollama.found.title")}</Tag>
                  <span class="text-[12px] text-v2-text-text-muted">
                    {language.t("ollama.found.models", { count: value().models.length })}
                  </span>
                </div>
              </Show>
            )}
          </Show>

          <Show when={result.loading}>
            <div class="text-v2-text-text-muted">{language.t("ollama.checking")}</div>
          </Show>

          <Show when={result()?.status === "found"}>
            <ButtonV2
              type="button"
              variant="contrast"
              disabled={pending()}
              onClick={() => void add(result()?.models ?? [])}
            >
              {pending() ? language.t("common.saving") : language.t("ollama.add")}
            </ButtonV2>
          </Show>

          <Show when={result()?.status === "empty"}>
            <div class="flex flex-col gap-3">
              <div class="text-v2-text-text-muted">{language.t("ollama.empty.body")}</div>
              <Suggested />
              <ButtonV2 type="button" variant="neutral" disabled={pending()} onClick={() => void add([])}>
                {language.t("ollama.addanyway")}
              </ButtonV2>
            </div>
          </Show>

          <Show when={result()?.status === "unavailable"}>
            <div class="flex flex-col gap-4">
              <div class="text-v2-text-text-muted">{language.t("ollama.notfound.title")}</div>
              <Guidance />
              <Suggested />
              <div class="flex gap-2">
                <ButtonV2 type="button" variant="neutral" disabled={pending()} onClick={() => void add([])}>
                  {language.t("ollama.addanyway")}
                </ButtonV2>
                <ButtonV2 type="button" variant="ghost-muted" onClick={() => void refetch()}>
                  {language.t("ollama.retry")}
                </ButtonV2>
              </div>
            </div>
          </Show>
        </div>
      </DialogBody>
    </DialogV2>
  )
}
