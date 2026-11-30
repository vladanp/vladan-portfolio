import { site } from "./site.ts";

export interface StructuredDataOptions {
  readonly homeURL: string;
  readonly pageTitle: string;
  readonly description: string;
  readonly dateCreated: string;
  readonly dateModified: string;
}

export function buildStructuredData({
  homeURL,
  pageTitle,
  description,
  dateCreated,
  dateModified,
}: StructuredDataOptions) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@id": `${homeURL}#website`,
        "@type": "WebSite",
        name: site.name,
        alternateName: [...site.alternateNames],
        url: homeURL,
        inLanguage: site.locale,
      },
      {
        "@type": "ProfilePage",
        name: pageTitle,
        description,
        url: homeURL,
        dateCreated,
        dateModified,
        inLanguage: site.locale,
        isPartOf: { "@id": `${homeURL}#website` },
        mainEntity: {
          "@id": `${homeURL}#person`,
          "@type": "Person",
          name: site.name,
          alternateName: site.searchName,
          description,
          jobTitle: site.jobTitle,
          url: homeURL,
          email: site.email,
          homeLocation: {
            "@type": "Place",
            name: site.location,
          },
          sameAs: site.socialLinks.map((link) => link.url),
          worksFor: {
            "@type": "Organization",
            name: site.currentEmployer,
            url: site.currentEmployerUrl,
          },
          knowsAbout: [...site.knowsAbout],
        },
      },
    ],
  } as const;
}
