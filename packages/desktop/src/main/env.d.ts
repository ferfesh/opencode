interface ImportMetaEnv {
  readonly DEMUG_CHANNEL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare module "virtual:demug-server" {
  export namespace Server {
    export const listen: typeof import("../../../demug/dist/types/src/node").Server.listen
    export type Listener = import("../../../demug/dist/types/src/node").Server.Listener
  }
  export namespace Config {
    export const get: typeof import("../../../demug/dist/types/src/node").Config.get
    export type Info = import("../../../demug/dist/types/src/node").Config.Info
  }
  export const bootstrap: typeof import("../../../demug/dist/types/src/node").bootstrap
}
