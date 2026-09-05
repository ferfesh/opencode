export * from "./client.js"
export * from "./server.js"

import { createdeMugClient } from "./client.js"
import { createdeMugServer } from "./server.js"
import type { ServerOptions } from "./server.js"

export * as data from "./data.js"

export async function createdeMug(options?: ServerOptions) {
  const server = await createdeMugServer({
    ...options,
  })

  const client = createdeMugClient({
    baseUrl: server.url,
  })

  return {
    client,
    server,
  }
}
