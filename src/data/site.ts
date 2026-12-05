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
    "Vladan Petrovic is a Senior Software Engineer at Rivian specializing in TypeScript, React, Node.js, software architecture, and developer experience.",
  name: "Vladan Petrović",
  firstName: "Vladan",
  lastName: "Petrović",
  handle: "vladanp",
  alternateNames: ["Vladan Petrovic", "vladan.dev"],
  jobTitle: "Senior Software Engineer",
  location: "Belgrade, Serbia",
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
    "Node.js",
    "Full stack software development",
    "Software architecture",
    "Continuous integration",
    "Developer experience",
    "AI assisted software development",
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
