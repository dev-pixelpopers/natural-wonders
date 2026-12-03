import type { LegalSection } from "@/components/layout/LegalPage";

/*
 * Starter legal copy. Have it reviewed by counsel before launch; it is written to
 * fit the site's tone and structure, not as legal advice.
 */

export const LEGAL_UPDATED = "November 6, 2026";

export const terms: LegalSection[] = [
  {
    heading: "Acceptance of terms",
    body: [
      "By accessing or using the Natural Wunderz website, you agree to these Terms of Use. If you do not agree, please do not use the site.",
    ],
  },
  {
    heading: "Use of the site",
    body: [
      "You may use this site for lawful purposes only. You agree not to interfere with the site’s operation, attempt to gain unauthorized access, or use the site to transmit harmful or unlawful material.",
    ],
  },
  {
    heading: "Intellectual property",
    body: [
      "All content on this site, including brand names, logos, product images, text and design, is owned by Natural Wunderz or its licensors and is protected by intellectual-property laws. You may not reproduce or distribute it without our written permission.",
    ],
  },
  {
    heading: "Product information",
    body: [
      "We aim to describe our products accurately, but packaging, formulas and availability may change. Always read the product label before use. Product information on this site is not medical advice.",
    ],
  },
  {
    heading: "Inquiries and communications",
    body: [
      "Information you send through our contact form is used to respond to your inquiry. Submitting an inquiry does not create a business relationship or obligate either party until a written agreement is in place.",
    ],
  },
  {
    heading: "Limitation of liability",
    body: [
      "The site is provided “as is”. To the fullest extent permitted by law, Natural Wunderz is not liable for any indirect or consequential loss arising from your use of the site.",
    ],
  },
  {
    heading: "Changes to these terms",
    body: [
      "We may update these terms from time to time. The date at the top of this page shows when they were last revised. Continued use of the site means you accept the updated terms.",
    ],
  },
];

export const privacy: LegalSection[] = [
  {
    heading: "Information we collect",
    body: [
      "When you contact us, we collect the details you provide, such as your name, company email, area of interest and message.",
      "Like most websites, we may also collect basic technical information such as browser type, device and pages visited, to keep the site running well.",
    ],
  },
  {
    heading: "How we use it",
    body: [
      "We use your information to respond to inquiries, share information you have requested, and improve our website and services. We do not sell your personal information.",
    ],
  },
  {
    heading: "Sharing",
    body: [
      "We share information only with service providers who help us operate the site and respond to you (for example, our email provider), and when required by law.",
    ],
  },
  {
    heading: "Retention",
    body: [
      "We keep inquiry details for as long as needed to respond and maintain a record of our business communications, then delete or anonymize them.",
    ],
  },
  {
    heading: "Your choices",
    body: [
      "You can ask us to access, correct or delete the personal information we hold about you. California residents may have additional rights under the CCPA/CPRA. To make a request, contact us using the details below.",
    ],
  },
  {
    heading: "Security",
    body: [
      "We use reasonable safeguards to protect your information. No method of transmission over the internet is completely secure, so we cannot guarantee absolute security.",
    ],
  },  {
    heading: "Cookies",
    body: [
      "We use a strictly necessary cookie to remember your cookie choices. Analytics or marketing cookies are only used if you opt in. See our Cookie Policy for details, and use “Cookie Settings” at the bottom of any page to change your choices.",
    ],
  },
];

export const returns: LegalSection[] = [
  {
    heading: "Retail purchases",
    body: [
      "Natural Wunderz products bought in stores or online are covered by the retailer’s own return policy. Please contact the store or marketplace where you made your purchase.",
    ],
  },
  {
    heading: "Product concerns",
    body: [
      "If a product arrives damaged, leaks, or doesn’t perform as expected, we want to know. Contact us with the product name, batch code (printed on the pack) and a photo, and we’ll make it right.",
    ],
  },
  {
    heading: "Wholesale and private-label orders",
    body: [
      "Returns, shortages and damages on wholesale or private-label orders are handled under the terms of your purchase agreement. Please report any issues within the timeframe stated in your agreement.",
    ],
  },
  {
    heading: "Allergic reactions",
    body: [
      "Always patch test new products. If you experience irritation, stop using the product immediately and consult a healthcare professional, then let us know so we can follow up.",
    ],
  },
];

/*
 * Cookie Policy and Accessibility Statement: PLACEHOLDER copy. Both must be reviewed by the
 * client's counsel before launch, and the cookie list must be updated whenever a tracking
 * tool is added (see src/components/consent/ConsentScripts.tsx).
 */
export const COOKIES_UPDATED = "December 1, 2026";

export const cookies: LegalSection[] = [
  {
    heading: "What cookies are",
    body: [
      "Cookies are small text files a website stores in your browser. Similar technologies, such as pixels and local storage, work in a similar way. In this policy we call them all “cookies”.",
    ],
  },
  {
    heading: "How we group them",
    body: [
      "Strictly necessary: required for the site to work and to remember your cookie choice. These are always on.",
      "Analytics: help us understand how the site is used so we can improve it. Off unless you opt in.",
      "Marketing: used by advertising partners to show relevant ads and measure campaigns. Off unless you opt in.",
    ],
  },
  {
    heading: "Cookies we use today",
    body: [
      "nw_consent (strictly necessary, first party, 12 months): stores your cookie choices, the version of this policy you agreed to and when you chose.",
      "We do not currently use any analytics or marketing cookies. If we add them, they will be listed here and will only be set after you opt in.",
    ],
  },
  {
    heading: "Third-party content",
    body: [
      "Our Instagram feed shows images hosted by Instagram (Meta). Loading those images connects your browser to Instagram’s servers, which can see your IP address and browser details, but no Instagram cookies are set through our site. Links to social profiles open those sites, which have their own cookie policies.",
    ],
  },
  {
    heading: "Your choices",
    body: [
      "You can accept or reject non-essential cookies when you first visit, and change your mind at any time using “Cookie Settings” at the bottom of every page. You can also block or delete cookies in your browser settings.",
      "We honor the Global Privacy Control (GPC) browser signal as a request to opt out of the sale or sharing of personal information, as required by California and other US state privacy laws.",
    ],
  },
  {
    heading: "Changes to this policy",
    body: [
      "We will update this page when the cookies we use change. If the change is significant, we will ask for your consent again.",
    ],
  },
];

export const accessibility: LegalSection[] = [
  {
    heading: "Our commitment",
    body: [
      "Natural Wunderz wants everyone to be able to use our website, including people who rely on assistive technology. We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.2, Level AA.",
    ],
  },
  {
    heading: "What we have done",
    body: [
      "The site supports keyboard navigation with visible focus, includes a “Skip to main content” link, uses headings and landmarks to describe page structure, provides text alternatives for meaningful images, labels every form field and announces form errors.",
      "Animations respect your device’s “reduce motion” setting, and rotating reviews can be paused.",
    ],
  },
  {
    heading: "Known limitations",
    body: [
      "Some content comes from third parties, such as our Instagram feed and retailer pages we link to, and we cannot fully control its accessibility. Instagram posts may not include descriptive text for images or captions for videos.",
      "We are continuing to review color contrast and other details across the site.",
    ],
  },
  {
    heading: "Feedback and help",
    body: [
      "If you have difficulty using any part of this site, or need information in another format, please contact us. We aim to respond within five business days.",
    ],
  },
];

/** Each legal page's intro, date and sections (the CMS seeds its "Page content" from this). */
export const legalSections = {
  terms: { intro: "Please read these terms carefully before using the Natural Wunderz website.", updated: LEGAL_UPDATED, sections: terms },
  privacy: { intro: "How Natural Wunderz collects, uses and protects the information you share with us.", updated: LEGAL_UPDATED, sections: privacy },
  returns: { intro: "Our approach to returns, product concerns and wholesale order issues.", updated: LEGAL_UPDATED, sections: returns },
  cookies: { intro: "How Natural Wunderz uses cookies and similar technologies, and how you can control them.", updated: COOKIES_UPDATED, sections: cookies },
  accessibility: { intro: "Our commitment to making the Natural Wunderz website usable for everyone.", updated: COOKIES_UPDATED, sections: accessibility },
};
