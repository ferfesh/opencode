import { ButtonV2 } from "@demug-ai/ui/v2/button-v2"
import { DialogBody, DialogHeader, DialogTitle, DialogV2 } from "@demug-ai/ui/v2/dialog-v2"
import { Tag } from "@demug-ai/ui/v2/badge-v2"
import { ProviderIcon } from "@demug-ai/ui/provider-icon"
import { useDialog } from "@demug-ai/ui/context/dialog"
import { type Accessor, type Component, createMemo, For, Show } from "solid-js"
import { ExternalLink } from "@/components/external-link"
import { useLanguage } from "@/context/language"
import { useProviders } from "@/hooks/use-providers"
import { DialogConnectProvider, useProviderConnectController } from "./dialog-connect-provider"
import { DialogOllama } from "./dialog-ollama"

interface FreeProvider {
  id: string
  keyUrl: string
  limitsKey: string
  backup?: boolean
}

const FREE_PROVIDERS: FreeProvider[] = [
  { id: "groq", keyUrl: "https://console.groq.com/keys", limitsKey: "freeKeys.provider.groq.limits" },
  { id: "google", keyUrl: "https://aistudio.google.com/apikey", limitsKey: "freeKeys.provider.google.limits" },
  { id: "mistral", keyUrl: "https://console.mistral.ai/api-keys", limitsKey: "freeKeys.provider.mistral.limits" },
  { id: "openrouter", keyUrl: "https://openrouter.ai/keys", limitsKey: "freeKeys.provider.openrouter.limits" },
  { id: "nvidia", keyUrl: "https://build.nvidia.com/", limitsKey: "freeKeys.provider.nvidia.limits" },
  { id: "zai", keyUrl: "https://z.ai/manage/apikey", limitsKey: "freeKeys.provider.zai.limits" },
  {
    id: "opencode",
    keyUrl: "https://opencode.ai/auth",
    limitsKey: "freeKeys.provider.opencode.limits",
    backup: true,
  },
]

export const DialogFreeKeys: Component<{ directory?: Accessor<string | undefined> }> = (props) => {
  const dialog = useDialog()
  const language = useLanguage()
  const providers = useProviders(() => props.directory?.())
  const connectController = useProviderConnectController()

  const connected = createMemo(() => new Set(providers.connected().map((p) => p.id)))

  const info = (id: string) => providers.all().get(id)

  const freeCount = (id: string) => {
    const provider = info(id)
    if (!provider) return 0
    return Object.values(provider.models ?? {}).filter((model) => model.cost?.input === 0).length
  }

  const connect = (id: string) => {
    connectController.select(id)
    void dialog.show(() => <DialogConnectProvider directory={props.directory} controller={connectController} />)
  }

  const rows = createMemo(() => ({
    free: FREE_PROVIDERS.filter((p) => !p.backup),
    backup: FREE_PROVIDERS.filter((p) => p.backup),
  }))

  function Card(props: { provider: FreeProvider }) {
    const provider = () => info(props.provider.id)
    const name = createMemo(() => provider()?.name ?? props.provider.id)
    const count = createMemo(() => freeCount(props.provider.id))
    const isConnected = createMemo(() => connected().has(props.provider.id))

    return (
      <div class="flex items-center gap-3 rounded-lg border border-v2-border-border-subtle px-3 py-2.5">
        <ProviderIcon id={props.provider.id} width={20} height={20} class="shrink-0" />
        <div class="flex min-w-0 flex-1 flex-col gap-0.5">
          <div class="flex items-center gap-2">
            <span class="truncate text-[13px] font-[530] text-v2-text-text-base">{name()}</span>
            <Show when={count() > 0}>
              <span class="shrink-0 text-[12px] text-v2-text-text-muted">
                {language.t("freeKeys.models", { count: count() })}
              </span>
            </Show>
            <Show when={props.provider.backup}>
              <Tag>{language.t("freeKeys.section.backup")}</Tag>
            </Show>
          </div>
          <div class="truncate text-[12px] text-v2-text-text-muted">{language.t(props.provider.limitsKey)}</div>
          <ExternalLink
            href={props.provider.keyUrl}
            class="w-fit text-[12px] focus-visible:rounded-xs focus-visible:outline-2 focus-visible:outline-v2-border-border-focus"
          >
            {language.t("freeKeys.getkey")}
          </ExternalLink>
        </div>
        <Show
          when={!isConnected()}
          fallback={<Tag>{language.t("freeKeys.connected")}</Tag>}
        >
          <ButtonV2 size="normal" variant="neutral" icon="plus" onClick={() => connect(props.provider.id)}>
            {language.t("common.connect")}
          </ButtonV2>
        </Show>
      </div>
    )
  }

  return (
    <DialogV2
      containerClass="!h-[min(calc(100vh_-_16px),560px)] !w-[min(calc(100vw_-_16px),560px)]"
      class="[font-family:var(--v2-font-family-sans)] [&_[data-slot=dialog-header]]:!px-5 [&_[data-slot=dialog-header-title]]:!text-[15px] [&_[data-slot=dialog-header-title]]:!tracking-[-0.13px]"
    >
      <DialogHeader closeLabel={language.t("common.close")}>
        <DialogTitle>{language.t("freeKeys.title")}</DialogTitle>
      </DialogHeader>
      <DialogBody class="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        <p class="mb-4 text-[13px] leading-5 text-v2-text-text-muted">{language.t("freeKeys.subtitle")}</p>
        <div class="mb-2 text-[12px] font-[530] uppercase tracking-wide text-v2-text-text-muted">
          {language.t("freeKeys.section.free")}
        </div>
        <div class="mb-4 flex flex-col gap-2">
          <For each={rows().free}>{(provider) => <Card provider={provider} />}</For>
        </div>
        <Show when={rows().backup.length > 0}>
          <div class="mb-2 text-[12px] font-[530] uppercase tracking-wide text-v2-text-text-muted">
            {language.t("freeKeys.section.backup")}
          </div>
          <div class="flex flex-col gap-2">
            <For each={rows().backup}>{(provider) => <Card provider={provider} />}</For>
          </div>
        </Show>
        <div class="mt-4 flex items-center gap-3 rounded-lg border border-v2-border-border-subtle px-3 py-2.5">
          <div class="flex min-w-0 flex-1 flex-col gap-0.5">
            <span class="truncate text-[13px] font-[530] text-v2-text-text-base">{language.t("ollama.title")}</span>
            <span class="truncate text-[12px] text-v2-text-text-muted">{language.t("ollama.subtitle")}</span>
          </div>
          <ButtonV2
            size="normal"
            variant="neutral"
            icon="plus"
            onClick={() => void dialog.show(() => <DialogOllama />)}
          >
            {language.t("ollama.add")}
          </ButtonV2>
        </div>
      </DialogBody>
    </DialogV2>
  )
}
