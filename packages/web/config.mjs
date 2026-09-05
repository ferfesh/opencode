const stage = process.env.SST_STAGE || "dev"

export default {
  url: stage === "production" ? "https://demug.ai" : `https://${stage}.demug.ai`,
  console: stage === "production" ? "https://demug.ai/auth" : `https://${stage}.demug.ai/auth`,
  email: "help@anoma.ly",
  socialCard: "https://social-cards.sst.dev",
  github: "https://github.com/ferfesh/demug",
  discord: "https://demug.ai/discord",
  headerLinks: [
    { name: "app.header.home", url: "/" },
    { name: "app.header.docs", url: "/docs/" },
  ],
}
