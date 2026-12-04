/**
 * The website's built-in page copy: every heading, intro and list the CMS
 * can edit, page by page and section by section.
 *
 * - Without a CMS (or when it can't be reached) the site renders exactly this.
 * - The CMS is seeded from this file (backend/scripts/export-frontend-content.mjs),
 *   so its admin forms start with what the site shows today.
 *
 * A title's line breaks are written as "\n". `{brand}` / `{category}` in a
 * template are filled in with the brand's or category's name.
 *
 * Sections whose `content` is `{}` show a block whose text lives in "Shared
 * sections"; on a page they're just an on/off switch for that block.
 *
 * Keep this file free of React and Next imports: the export script loads it
 * with plain Node.
 */
import { pillars, retailers, contact as contactInfo, interestOptions } from "@/data/content";
import { legalSections } from "@/data/legal";
import {
  capabilityDetails,
  faqs,
  milestones,
  privateLabelBenefits,
  privateLabelSteps,
  resources,
  stats,
  values,
} from "@/data/pages";

const IMG = "/assets/images";

/** Product types listed next to each category on /products (editable per category in the CMS). */
export const productTypes: Record<string, string[]> = {
  "hair-care": ["Shampoos", "Conditioners", "Treatments", "Styling creams"],
  "body-care": ["Body washes", "Lotions & butters", "Body oils", "Fragrance mists"],
  "skin-care": ["Cleansers", "Moisturizers", "Serums", "Targeted treatments"],
  "mens-care": ["Beard oils", "Hair & body washes", "Conditioners", "Grooming essentials"],
  "pet-care": ["Shampoos", "Conditioners", "Coat sprays", "Paw care"],
  "baby-care": ["Gentle washes", "Lotions", "Shampoos", "Diaper care"],
};

/** Where each landscape brand photo is anchored inside the tall home page card. */
export const brandPhotoPositions: Record<string, string> = {
  "natural-wunderz": "64% 50%",
  "gentlemen-supply": "50% 50%",
  "juice-day": "57% 50%",
  suzu: "45% 50%",
};

/** Photos for the capability slides, in order. */
const capabilityPhotos = [
  "category-hair-care.jpg",
  "capabilities-formulation.jpg",
  "brand-natural-wunderz.jpg",
  "category-skin-care.jpg",
  "portfolio-featured.jpg",
  "category-body-bath.jpg",
  "brand-gentlemen-supply.jpg",
];

const hero = <E extends Record<string, unknown> = Record<never, never>>(title: string, intro: string, extra?: E) =>
  ({ title, intro, ...extra }) as { title: string; intro: string } & E;
const contactPanel = (title: string, intro: string) => ({ title, intro });

export type SectionDef = { label: string; content: Record<string, unknown> };
export type PageDef = {
  slug: string;
  title: string;
  seo: { title: string; description: string };
  sections: Record<string, SectionDef>;
};

export const pageDefaults = {
  /* ───────────────────────────── Shared ───────────────────────────── */
  shared: {
    slug: "shared",
    title: "Shared sections",
    seo: { title: "", description: "" },
    sections: {
      contact: {
        label: "Contact panel",
        content: {
          title: "Let’s Talk About What’s Next.",
          intro:
            "Interested in carrying our brands, learning more about our products or exploring Contract Manufacturing? Share a brief description of what you have in mind, and our team will get back to you.",
          link_label: "Inquire Now",
          link_href: "/contact",
        },
      },
      contact_form: {
        label: "Contact form",
        content: {
          heading_line_1: "Have a Question",
          heading_line_2: "Get In Touch",
          required_note: "All fields are required.",
          name_label: "Name",
          email_label: "Company Email",
          interest_label: "Area of Interest",
          interest_placeholder: "Choose one",
          message_label: "Message",
          message_placeholder: "Briefly tell us what you’re looking for.",
          submit_label: "submit",
          sending_label: "sending…",
          success_message: "Thank you! Your message is on its way. Our team will get back to you shortly.",
          send_another_label: "Send another message",
          interests: interestOptions.map((o) => ({ value: o.value, label: o.label })),
        },
      },
      why_brands: {
        label: "Why work with us",
        content: {
          heading: "Why Work With Us?",
          intro:
            "With decades of manufacturing experience, we bring formulation, packaging and production together to get well-made products onto shelves faster and at price points that work.",
          pillars: pillars.map((p) => ({ ...p })),
        },
      },
      reach: {
        label: "Retail reach",
        content: {
          statement:
            "Natural Wunderz has an established presence in stores across the United States. Today, our products are sold in stores nationwide, and that footprint continues to expand with both existing and new partners.",
          stores: 16000,
          stores_label: "US Stores",
          retailers: retailers.map((r) => ({ ...r })),
        },
      },
      capabilities: {
        label: "Capabilities",
        content: {
          heading: "Capabilities Behind the Brands.",
          items: capabilityDetails.map((c, i) => ({
            title: c.title.trim(),
            body: c.body.trim(),
            points: [...c.points],
            image: `${IMG}/${capabilityPhotos[i % capabilityPhotos.length]}`,
          })),
        },
      },
      process: {
        label: "Process steps",
        content: { items: privateLabelSteps.map((s) => ({ ...s })) },
      },
      stats: {
        label: "Stats",
        content: { items: stats.map((s) => ({ ...s })) },
      },
      faq: {
        label: "FAQ",
        content: { items: faqs.map((f) => ({ ...f })) },
      },
      testimonials: {
        label: "Reviews heading",
        content: { heading: "What People Are Saying About Our Products" },
      },
      instagram: {
        label: "Instagram",
        content: {
          heading: "Follow Us On Instagram",
          body: "Behind the formulas, the launches and the shelves they land on. Real products, real retail, every week.",
          handle: "naturalwunderz",
          url: "https://www.instagram.com/naturalwunderz/",
        },
      },
      header_menu: {
        label: "Header menu panel",
        content: {
          tagline: "Let’s talk about what’s next.",
          button_label: "Start a Conversation",
          button_href: "/contact",
        },
      },
      not_found: {
        label: "404 page",
        content: {
          title: "Lost in the Garden.",
          intro: "The page you’re looking for has moved or no longer exists.",
          home_label: "Back to Home",
          contact_label: "Contact Us",
        },
      },
    },
  },

  /* ────────────────────────────── Home ────────────────────────────── */
  home: {
    slug: "home",
    title: "Home",
    seo: {
      title: "Natural Wunderz | Beauty & Personal Care Manufacturer",
      // Was (118 chars, under the 120–160 SEO range):
      // "Natural Wunderz is a beauty and personal-care manufacturer and brand builder, bringing products from concept to shelf.",
      description:
        "Natural Wunderz is a Southern California beauty and personal-care manufacturer and brand builder, taking hair, skin and body care from concept to shelf.",
    },
    sections: {
      hero: {
        label: "Hero",
        content: hero(
          "Powering the Next Generation of Beauty.",
          "Natural Wunderz is a Southern California beauty and personal care company with a family of brands sold at retailers nationwide. As a brand builder and manufacturer, we bring thoughtful formulas, carefully chosen ingredients and distinctive packaging to market.",
        ),
      },
      brands: {
        label: "Brands",
        content: {
          heading: "Distinctive Brands, Thoughtfully Made.",
          intro:
            "Each brand has its own personality, ingredient story and product focus, creating distinct collections for different consumers and everyday routines.",
          card_button: "Explore Now",
        },
      },
      categories: {
        label: "What we make",
        content: {
          heading: "What We Make",
          intro: "We bring premium formulas to everyday categories, with products designed to feel as good as they perform.",
        },
      },
      why_brands: { label: "Why work with us", content: {} },
      reach: { label: "Retail reach", content: {} },
      capabilities: { label: "Capabilities", content: {} },
      testimonials: { label: "Reviews", content: {} },
      instagram: { label: "Instagram", content: {} },
      contact: { label: "Contact panel", content: {} },
    },
  },

  /* ────────────────────────────── About ───────────────────────────── */
  about: {
    slug: "about",
    title: "About Us",
    seo: {
      title: "About Us",
      description:
        "Natural Wunderz is a Southern California beauty manufacturer and brand builder with 30 years of experience bringing products from concept to shelf.",
    },
    sections: {
      hero: {
        label: "Hero",
        content: hero(
          "Makers Behind\nthe Brands.",
          "We are a beauty and personal-care manufacturer and brand builder. For three decades we’ve combined thoughtful formulas, carefully chosen ingredients and distinctive packaging to bring products from concept to shelf.",
        ),
      },
      story: {
        label: "Our story",
        content: {
          eyebrow: "Our Story",
          title: "From Formula to Shelf, Under One Roof.",
          paragraphs: [
            "Natural Wunderz began on the manufacturing floor. Long before we launched our own brands, we were formulating, filling and shipping personal-care products for others, learning what makes a product work in the hand and on the shelf.",
            "Today we develop and manufacture a growing family of distinct brands across body & bath, hair care, men’s grooming and skin care. Because we make the products behind our brands, the original vision stays connected to its execution.",
          ],
          image: `${IMG}/portfolio-papaya-lotion.jpg`,
          image_alt: "Natural Wunderz body care products",
        },
      },
      stats: { label: "Stats", content: {} },
      why_brands: { label: "Why work with us", content: {} },
      values: {
        label: "Values",
        content: {
          eyebrow: "What We Value",
          title: "Simple Ideas.\nCarefully Made.",
          body: "Four principles guide every product we develop, from the first brief to the finished bottle on the shelf.",
          items: values.map((v) => ({ ...v })),
        },
      },
      journey: {
        label: "Journey",
        content: {
          eyebrow: "Our Journey",
          title: "Three Decades in the Making.",
          items: milestones.map((m) => ({ ...m })),
        },
      },
      reach: { label: "Retail reach", content: {} },
      contact: { label: "Contact panel", content: {} },
    },
  },

  /* ───────────────────────────── Brands ───────────────────────────── */
  brands: {
    slug: "brands",
    title: "Our Brands",
    seo: {
      title: "Our Brands",
      description:
        "Explore the Natural Wunderz family of beauty and personal-care brands, each with its own personality, ingredient story and product focus.",
    },
    sections: {
      hero: {
        label: "Hero",
        content: hero(
          "Distinctive Brands,\nThoughtfully Made.",
          "Each brand has its own personality, ingredient story and product focus, creating distinct collections for different consumers and everyday routines.",
        ),
      },
      list: { label: "Brand list", content: { button: "Explore {brand}" } },
      retailers: {
        label: "For retailers",
        content: {
          eyebrow: "For Retailers",
          title: "Bring Our Brands to Your Shelves.",
          body: "Our brands are carried by leading online retailers across more than 16,000 US stores. Ask for line sheets, pricing and availability.",
        },
      },
      contact: {
        label: "Contact panel",
        content: contactPanel(
          "Carry Our Brands.",
          "Tell us about your stores, your shoppers and the categories you’re building. Our team will follow up with line sheets and next steps.",
        ),
      },
      brand_page: {
        label: "Brand page template",
        content: {
          story_eyebrow: "The Story Behind {brand}",
          focus_label: "Core Product Focus",
          more_eyebrow: "Keep Exploring",
          more_title: "More From Our Family.",
          more_button: "Explore Now",
          contact_title: "Carry {brand}.",
          contact_intro:
            "Interested in stocking {brand}? Share a little about your stores and our team will send line sheets, pricing and availability.",
        },
      },
    },
  },

  /* ──────────────────────────── Categories ─────────────────────────── */
  categories: {
    slug: "categories",
    title: "Categories",
    seo: {
      title: "Product Categories",
      description:
        "Hair care, body care, skin care, men's care, pet care and baby care: everyday personal care categories developed with fresh perspectives by Natural Wunderz.",
    },
    sections: {
      hero: {
        label: "Hero",
        content: hero(
          "Product Categories.\nEveryday Essentials.",
          "We bring premium formulas to everyday categories, with products designed to feel as good as they perform.",
        ),
      },
      explore: {
        label: "Explore by category",
        content: {
          eyebrow: "Category Architecture",
          title: "Explore By Category",
          intro:
            "Each product category is crafted with tailored active ingredients, clean formulations, and captivating fragrance profiles.",
          card_link: "Browse Category Page →",
        },
      },
      testimonials: { label: "Reviews", content: {} },
      contact: {
        label: "Contact panel",
        content: contactPanel(
          "Develop With Us Across Categories.",
          "Looking for specific formulas, custom pack sizes, or Contract Manufacturing options in these categories? Tell us what you have in mind and our team will put together options.",
        ),
      },
      category_page: {
        label: "Category page template",
        content: {
          badge: "View Products",
          contact_title: "Develop {category} Products With Us.",
          contact_intro:
            "Looking for custom formulations, pack sizes, or Contract Manufacturing solutions in {category_lower}? Tell us what you have in mind.",
        },
      },
    },
  },

  /* ───────────────────────────── Products ──────────────────────────── */
  products: {
    slug: "products",
    title: "Products",
    seo: {
      title: "Products",
      description:
        "Hair care, body care, skin care, men's care, pet care and baby care: everyday categories developed with fresh perspectives by Natural Wunderz.",
    },
    sections: {
      hero: {
        label: "Hero",
        content: hero(
          "Everyday Categories.\nFresh Perspectives.",
          "We bring premium formulas to everyday categories, with products designed to feel as good as they perform.",
          { badge: "Browse Categories" },
        ),
      },
      list: {
        label: "Category rows",
        content: { eyebrow: "Category", found_in: "Find it in", button: "Enquire About {category}" },
      },
      testimonials: { label: "Reviews", content: {} },
      contact: {
        label: "Contact panel",
        content: contactPanel(
          "Find the Right Products.",
          "Looking for a specific category, pack size or price point? Tell us what you have in mind and our team will put together options.",
        ),
      },
    },
  },

  /* ─────────────────────────── Capabilities ─────────────────────────── */
  capabilities: {
    slug: "capabilities",
    title: "Capabilities",
    seo: {
      title: "Capabilities",
      description:
        "Custom formulation, brand design, sourcing, manufacturing, quality control and fulfillment: the integrated capabilities behind Natural Wunderz.",
    },
    sections: {
      hero: {
        label: "Hero",
        content: hero(
          "Capabilities Behind\nthe Brands.",
          "From the first formula to the final shipment, every step happens with us. Integrated development, branding, sourcing, manufacturing and fulfillment let us launch quickly with quality, value and shelf appeal.",
        ),
      },
      explorer: { label: "Capability explorer", content: {} },
      stats: { label: "Stats", content: {} },
      process: {
        label: "How we work",
        content: {
          eyebrow: "How We Work",
          title: "One Partner, Concept to Shelf.",
          body: "A single connected process keeps the original idea intact and the timeline short.",
        },
      },
      integrated: {
        label: "Why integrated matters",
        content: {
          title: "Why Integrated Matters.",
          body: "When the people who formulate a product also make it, decisions happen faster and quality stays consistent.",
        },
      },
      contact: {
        label: "Contact panel",
        content: contactPanel(
          "Put Our Capabilities to Work.",
          "Have a product idea, a range to scale or a launch to accelerate? Tell us what you need and our team will recommend the right path.",
        ),
      },
    },
  },

  /* ─────────────────────── Contract Manufacturing ────────────────────── */
  "contract-manufacturing": {
    slug: "contract-manufacturing",
    title: "Contract Manufacturing",
    seo: {
      title: "Contract Manufacturing",
      description:
        "Launch your own beauty and personal-care line with Natural Wunderz: formulation, packaging, manufacturing and fulfillment under one roof.",
    },
    sections: {
      hero: {
        label: "Hero",
        content: hero(
          "Your Brand.\nOur Expertise.",
          "Launch a beauty or personal-care line with a manufacturer that builds brands of its own. We bring the formulas, packaging, production and fulfillment so you can focus on your customer.",
          { badge: "Start Your Project" },
        ),
      },
      benefits: {
        label: "Benefits",
        content: { items: privateLabelBenefits.map((b) => ({ ...b })) },
      },
      process: {
        label: "The process",
        content: {
          eyebrow: "The Process",
          title: "From Brief to Shelf in Five Steps.",
          body: "A clear, collaborative path with one team accountable from the first conversation to replenishment.",
        },
      },
      capabilities: { label: "Capabilities", content: {} },
      faq: {
        label: "Manufacturing FAQ",
        content: { eyebrow: "Good to Know", title: "Manufacturing FAQ", items: faqs.slice(1, 6).map((f) => ({ ...f })) },
      },
      contact: {
        label: "Contact panel",
        content: contactPanel(
          "Let’s Build Your Line.",
          "Share your concept, target customer and price point. Our team will come back with a recommended approach, timelines and next steps.",
        ),
      },
    },
  },

  /* ───────────────────────────── Resources ──────────────────────────── */
  resources: {
    slug: "resources",
    title: "Resources",
    seo: {
      title: "Resources",
      description: "Guides, category insights and answers to common questions about working with Natural Wunderz.",
    },
    sections: {
      hero: {
        label: "Hero",
        content: hero(
          "Insights &\nAnswers.",
          "Guides for planning a launch, perspectives on the categories we work in and answers to the questions retailers and partners ask us most.",
        ),
      },
      cards: {
        label: "Resource cards",
        content: { items: resources.map((r) => ({ ...r })) },
      },
      faq: {
        label: "FAQ",
        content: {
          eyebrow: "FAQ",
          title: "Questions, Answered.",
          help: "Can’t find what you’re looking for? Email us at",
        },
      },
      contact: { label: "Contact panel", content: {} },
    },
  },

  /* ────────────────────────────── Contact ───────────────────────────── */
  contact: {
    slug: "contact",
    title: "Contact",
    seo: {
      title: "Contact",
      description: "Get in touch with Natural Wunderz about carrying our brands, our products or Contract Manufacturing.",
    },
    sections: {
      hero: {
        label: "Hero",
        content: hero(
          "Let’s Talk About\nWhat’s Next.",
          "Interested in carrying our brands, learning more about our products or exploring Contract Manufacturing? We’d love to hear from you.",
        ),
      },
      channels: {
        label: "Contact cards",
        content: {
          items: [
            {
              label: "Email Us",
              value: "{email}",
              href: "mailto:{email}",
              icon: `${IMG}/icon-mail.png`,
              note: "We reply within one business day",
            },
            {
              label: "Location",
              value: "{location}",
              href: "",
              icon: `${IMG}/icon-pin.svg`,
              note: "Meetings by appointment",
            },
          ],
          follow_label: "Follow along",
          faq_label: "Read our FAQs",
          faq_href: "/resources#faq",
        },
      },
      contact: {
        label: "Contact panel",
        content: contactPanel(
          "Send Us a Message.",
          "Share a brief description of what you have in mind, and our team will get back to you.",
        ),
      },
    },
  },

  /* ─────────────────────────────── Legal ────────────────────────────── */
  terms: legalPage("terms", "Terms of Use", legalSections.terms.intro),
  privacy: legalPage("privacy", "Privacy Policy", legalSections.privacy.intro),
  returns: legalPage("returns", "Returns", legalSections.returns.intro),
  cookies: legalPage("cookies", "Cookie Policy", legalSections.cookies.intro),
  accessibility: legalPage("accessibility", "Accessibility", legalSections.accessibility.intro, "Accessibility Statement"),
} satisfies Record<string, PageDef>;

function legalPage(slug: keyof typeof legalSections, title: string, intro: string, seoTitle = title) {
  const source = legalSections[slug];
  return {
    slug,
    title,
    seo: { title: seoTitle, description: intro },
    sections: {
      content: {
        label: "Page content",
        content: {
          title,
          intro,
          updated: source.updated,
          questions: "Questions about this page? Contact us at",
          sections: source.sections.map((s) => ({ heading: s.heading, body: [...s.body] })),
        },
      },
    },
  } satisfies PageDef;
}

export type PageSlug = keyof typeof pageDefaults;

/** Company details the site falls back to before Site settings are filled in. */
export const siteDefaults = {
  site_name: "Natural Wunderz",
  site_title: "Natural Wunderz | Beauty & Personal Care Manufacturer",
  // Was (118 chars): "Natural Wunderz is a beauty and personal-care manufacturer and brand builder, bringing products from concept to shelf.",
  site_description:
    "Natural Wunderz is a Southern California beauty and personal-care manufacturer and brand builder, taking hair, skin and body care from concept to shelf.",
  // Was: site_url: "https://www.naturalwunderz.com",
  site_url: "https://www.nw-brands.com",
  company_name: "Natural Wunderz",
  company_email: contactInfo.email,
  company_location: "Southern California",
  copyright: "© {year} Natural Wunderz. All Rights Reserved.",
  social_instagram: "https://www.instagram.com/naturalwunderz/",
  social_facebook: "",
};
