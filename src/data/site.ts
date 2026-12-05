export interface SocialLink {
  readonly name: string;
  readonly url: string;
}

export const site = {
  baseURL: "https://vladan.dev/",
  locale: "en-US",
  title: "Vladan Petrovic | Senior Software Engineer",
  copyright: "© Vladan Petrović",
  searchName: "Vladan Petrovic",
  email: "hello@vladan.dev",
  description:
    "Vladan Petrovic is a Senior Software Engineer at Rivian focused on TypeScript, React, Node.js, architecture, cloud tooling, and AI coding agents.",
  name: "Vladan Petrović",
  firstName: "Vladan",
  lastName: "Petrović",
  handle: "vladanp",
  alternateNames: ["Vladan Petrovic", "vladan.dev"],
  jobTitle: "Senior Software Engineer",
  location: "Belgrade, Serbia",
  addressLocality: "Belgrade",
  addressCountry: "RS",
  currentEmployer: "Rivian",
  currentEmployerUrl: "https://rivian.com/",
  currentEmployerLogoPath: "src/assets/images/rivian-wordmark.svg",
  socialImageAlt:
    "Vladan Petrović, Senior Software Engineer, currently at Rivian",
  manifestDescription:
    "Portfolio of Vladan Petrovic, Senior Software Engineer at Rivian.",
  themeColorLight: "#f5f1e8",
  themeColorDark: "#17181a",
  knowsAbout: [
    "TypeScript",
    "JavaScript",
    "React",
    "Next.js",
    "React Router",
    "Vite",
    "Node.js",
    "Turborepo",
    "Docker",
    "AWS",
    "Software architecture",
    "Continuous integration",
    "Developer experience",
    "AI coding agents",
    "Cloud automations",
  ],
  socialLinks: [
    {
      name: "LinkedIn",
      url: "https://www.linkedin.com/in/vladanpet",
    },
    {
      name: "GitHub",
      url: "https://github.com/vladanp",
    },
  ] satisfies readonly SocialLink[],
} as const;
