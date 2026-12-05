import { site } from "./site.ts";

export interface StructuredDataOptions {
  readonly homeURL: string;
  readonly pageTitle: string;
  readonly description: string;
  readonly dateCreated: string;
  readonly dateModified: string;
  readonly socialImageURL: string;
  readonly socialImageWidth: number;
  readonly socialImageHeight: number;
}

export function buildStructuredData({
  homeURL,
  pageTitle,
  description,
  dateCreated,
  dateModified,
  socialImageURL,
  socialImageWidth,
  socialImageHeight,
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
        publisher: { "@id": `${homeURL}#person` },
      },
      {
        "@id": `${homeURL}#profilepage`,
        "@type": "ProfilePage",
        name: pageTitle,
        description,
        url: homeURL,
        dateCreated,
        dateModified,
        inLanguage: site.locale,
        isPartOf: { "@id": `${homeURL}#website` },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: socialImageURL,
          width: socialImageWidth,
          height: socialImageHeight,
          caption: site.socialImageAlt,
        },
        mainEntity: {
          "@id": `${homeURL}#person`,
          "@type": "Person",
          name: site.name,
          givenName: site.firstName,
          familyName: site.lastName,
          alternateName: site.searchName,
          identifier: site.handle,
          description,
          image: socialImageURL,
          jobTitle: site.jobTitle,
          url: homeURL,
          email: site.email,
          homeLocation: {
            "@type": "Place",
            name: site.location,
            address: {
              "@type": "PostalAddress",
              addressLocality: site.addressLocality,
              addressCountry: site.addressCountry,
            },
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
