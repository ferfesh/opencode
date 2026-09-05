declare global {
  const DEMUG_VERSION: string
  const DEMUG_CHANNEL: string
}

export const InstallationVersion = typeof DEMUG_VERSION === "string" ? DEMUG_VERSION : "local"
export const InstallationChannel = typeof DEMUG_CHANNEL === "string" ? DEMUG_CHANNEL : "local"
export const InstallationLocal = InstallationChannel === "local"
