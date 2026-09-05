import { SECRET } from "./secret"
import { shortDomain } from "./stage"

const storage = new sst.cloudflare.Bucket("EnterpriseStorage")

new sst.cloudflare.x.SolidStart("Teams", {
  domain: shortDomain,
  path: "packages/enterprise",
  buildCommand: "bun run build:cloudflare",
  link: [SECRET.SupportApiKey],
  environment: {
    DEMUG_STORAGE_ADAPTER: "r2",
    DEMUG_STORAGE_ACCOUNT_ID: sst.cloudflare.DEFAULT_ACCOUNT_ID,
    DEMUG_STORAGE_ACCESS_KEY_ID: SECRET.R2AccessKey.value,
    DEMUG_STORAGE_SECRET_ACCESS_KEY: SECRET.R2SecretKey.value,
    DEMUG_STORAGE_BUCKET: storage.name,
  },
})
