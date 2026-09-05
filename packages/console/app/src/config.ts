/**
 * Application-wide constants and configuration
 */
export const config = {
  // Base URL
  baseUrl: "https://demug.ai",

  // GitHub
  github: {
    repoUrl: "https://github.com/ferfesh/demug",
    starsFormatted: {
      compact: "195K",
      full: "195,000",
    },
  },

  // Social links
  social: {
    twitter: "https://x.com/demug",
    discord: "https://discord.gg/demug",
  },

  // Static stats (used on landing page)
  stats: {
    contributors: "950",
    commits: "13,000",
    monthlyUsers: "16M",
  },
} as const
