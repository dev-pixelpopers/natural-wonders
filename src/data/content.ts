import { img } from "@/lib/design";

/** A photo layer inside a brand card, in Figma px relative to the 1023×558 card. */
export type CardLayer = {
  src: string;
  left: number;
  top: number;
  width: number;
  height: number;
  rotate?: number;
  flipX?: boolean;
};

export type Brand = {
  name: string;
  /** URL segment for the brand's detail page. */
  slug: string;
  /** Title lines as set in Figma. */
  titleLines: string[];
  description: string;
  /** Paragraph width in the 1023px card. */
  descriptionWidth: number;
  /** Photo layers, bottom to top. */
  layers: CardLayer[];
  shadow: string;
};

/**
 * The three overlapping cards in the Figma `Brands` layer (318:59), back to front.
 * Layers hidden entirely under another layer in Figma are left out.
 */
export const brands: Brand[] = [
  {
    name: "Natural Wunderz",
    slug: "natural-wunderz",
    titleLines: ["Natural", "Wunderz"],
    description:
      "Approachable care for the ingredient-conscious shopper. Natural Wunderz makes everyday beauty feel enjoyable and uncomplicated, with a down-to-earth personality rooted in familiar ingredients and everyday wellbeing.",
    descriptionWidth: 429,
    layers: [
      {
        src: img("brand-natural-wunderz.jpg"),
        left: -2,
        top: -37.8,
        width: 1165.68,
        height: 650.61,
        rotate: -0.35,
      },
    ],
    shadow: "0 4px 250px rgba(0,0,0,0.08)",
  },
  {
    name: "Gentlemen Supply",
    slug: "gentlemen-supply",
    titleLines: ["Gentlemen", "Supply"],
    description:
      "Confident care for men who appreciate a straightforward approach to grooming. Gentleman Supply brings a confident, understated character to daily rituals, with an uncomplicated approach to feeling well cared for.",
    descriptionWidth: 365,
    layers: [
      {
        src: img("brand-gentlemen-supply.jpg"),
        left: 213.04,
        top: -17,
        width: 825,
        height: 616,
      },
      {
        src: img("brand-gentlemen-supply.jpg"),
        left: -610.96,
        top: -17,
        width: 825,
        height: 616,
        flipX: true,
      },
    ],
    shadow: "0 4px 250px rgba(0,0,0,0.54)",
  },
  {
    name: "Juice Day",
    slug: "juice-day",
    titleLines: ["Juice", "Day"],
    description:
      "An upbeat take on body care for people drawn to freshness, fun and a little everyday escapism. Juice Day channels a fruit-inspired personality that makes caring for yourself feel lighthearted and full of possibility.",
    descriptionWidth: 334,
    layers: [
      // Mirrored copy hidden: it sat exactly under the main photo and showed through its transparent areas.
      // {
        // src: img("brand-juice-day.png"),
        // left: 0,
        // top: 0,
        // width: 1027,
        // height: 558,
        // flipX: true,
      // },
      {
        src: img("brand-juice-day.png"),
        left: 0,
        top: 0,
        width: 1027,
        height: 558,
      },
    ],
    shadow: "0 4px 250px rgba(0,0,0,0.54)",
  },
  {
    name: "Suzu",
    slug: "suzu",
    titleLines: ["Suzu"],
    description:
      "Refined, sensory body care inspired by Japanese aesthetics. Suzu blends illuminating dry oils, silkening washes and airy fragrance mists with delicate fruit botanicals and warm gourmand notes.",
    descriptionWidth: 380,
    layers: [
      {
        src: img("brand-suzu.png"),
        left: 0,
        top: 0,
        width: 1023,
        height: 558,
      },
    ],
    shadow: "0 4px 250px rgba(0,0,0,0.54)",
  },
];

export type Category = {
  title: string;
  /** Anchor id on the products page. */
  slug: string;
  description: string;
  descriptionWidth: number;
  image: string;
  /** Image crop inside the photo frame, as CSS percentages from Figma. */
  crop: { left: string; top: string; width: string; height: string };
};

/** Full-frame crop for the portrait placeholder art (no Figma crop yet). */
const PLACEHOLDER_CROP = { left: "0%", top: "0%", width: "100%", height: "100%" };

// Order and names per client feedback: Hair, Body, Skin, Men's, Pet, Baby.
export const categories: Category[] = [
  {
    title: "Hair Care",
    slug: "hair-care",
    description:
      "Shampoos, conditioners and treatments that bring a clear point of view to everyday hair-care routines.",
    descriptionWidth: 266,
    image: img("hair-care.jpeg"),
    crop: { left: "0", top: "0", width: "100%", height: "100%" },
  },
  {
    title: "Body Care",
    slug: "body-care",
    description:
      "Body washes, lotions, butters, oils and fragrance mists designed to make daily body care feel more personal.",
    descriptionWidth: 271,
    image: img("body-care.jpg"),
    crop: { left: "0%", top: "0%", width: "100%", height: "100%" },
  },
  {
    title: "Skin Care",
    slug: "skin-care",
    description:
      "Focused skin-care products built around thoughtful ingredients and easy-to-understand routines.",
    descriptionWidth: 261,
    image: img("skin-care.jpg"),
    crop: { left: "0%", top: "0%", width: "100%", height: "100%" },
  },
  {
    title: "Men's Care",
    slug: "mens-care",
    description:
      "Hair and body essentials presented through brands created specifically for men’s everyday needs.",
    descriptionWidth: 261,
    // category-mens-grooming.jpg actually shows Juice Day mists, so use the Gentleman Supply shot.
    image: img("men-care.jpg"),
    crop: { left: "0%", top: "0%", width: "100%", height: "100%" },
  },
  {
    // PLACEHOLDER: copy and image to be replaced with client-supplied content.
    title: "Pet Care",
    slug: "pet-care",
    description:
      "Gentle, thoughtfully formulated care for the four-legged members of the family, coming soon.",
    descriptionWidth: 266,
    image: img("pet-care.jpg"),
    crop: { left: "0%", top: "0%", width: "100%", height: "100%" },
  },
  {
    // PLACEHOLDER: copy and image to be replaced with client-supplied content.
    title: "Baby Care",
    slug: "baby-care",
    description:
      "Mild, caring essentials made with familiar ingredients for little ones' everyday routines, coming soon.",
    descriptionWidth: 266,
    image: img("baby-care.jpg"),
    crop: { left: "0%", top: "0%", width: "100%", height: "100%" },
  },
  // Hidden per client feedback; their products now live under Body Care.
  // {
  //   title: "Fragrance Mists",
  //   slug: "fragrance-mists",
  //   description:
  //     "Fine fragrance mists with juicy, fruit-forward scents that layer easily over everyday body care.",
  //   descriptionWidth: 266,
  //   image: img("brand-juice-day.png"),
  //   crop: { left: "-129.2%", top: "0%", width: "293.7%", height: "100%" },
  // },
  // {
  //   title: "Lotions & Butters",
  //   slug: "lotions-butters",
  //   description:
  //     "Nourishing lotions and body butters with familiar ingredients like mango, shea and oat milk.",
  //   descriptionWidth: 266,
  //   image: img("portfolio-mango.jpg"),
  //   crop: { left: "-93.5%", top: "0%", width: "287.1%", height: "100%" },
  // },
];

/**
 * Portfolio gallery tiles. Each Figma tile is a photo box masked to a window;
 * `box` is the photo size and `window` the visible area offset inside it.
 */
export type BrandKey = "natural-wunderz" | "juiceday" | "suzu";

export type PortfolioTile = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export const portfolioBrands: Record<BrandKey, { name: string; tiles: PortfolioTile[] }> = {
  "natural-wunderz": {
    name: "Natural Wunderz",
    tiles: [
      {
        src: "/assets/images/brands/natural wunderz/body care/Exfoliating Wash/Guava - EB.png",
        alt: "Natural Wunderz Guava Exfoliating Wash",
        width: 166,
        height: 331,
      },
      {
        src: "/assets/images/brands/natural wunderz/body care/Body Lotion/Mango + Oat Milk - LT.png",
        alt: "Natural Wunderz Mango & Oat Milk Body Lotion",
        width: 166,
        height: 331,
      },
      {
        src: "/assets/images/brands/natural wunderz/body care/Cream Body Wash/Papaya + Shea Butter - Cream BW.png",
        alt: "Natural Wunderz Papaya & Shea Butter Cream Body Wash",
        width: 165,
        height: 331,
      },
      {
        src: "/assets/images/portfolio-featured.jpg",
        alt: "Natural Wunderz Body Lotion Collection",
        width: 627,
        height: 480,
      },
      {
        src: "/assets/images/brands/natural wunderz/body care/Exfoliating Wash/Passion fruit - EB.png",
        alt: "Natural Wunderz Passion Fruit Exfoliating Wash",
        width: 165,
        height: 331,
      },
      {
        src: "/assets/images/brands/natural wunderz/hair care/Rosemary Scalp Care - Line/Rosemary - Serum.png",
        alt: "Natural Wunderz Rosemary Scalp Serum",
        width: 166,
        height: 331,
      },
      {
        src: "/assets/images/brands/natural wunderz/Mens/5-in All Day Wash - Cedar & Fresh Citrus.png",
        alt: "Natural Wunderz Men's 5-in-1 All Day Wash",
        width: 166,
        height: 331,
      },
    ],
  },
  "juiceday": {
    name: "Juice Day",
    tiles: [
      {
        src: "/assets/images/brands/juiceday/body care - coconut milk & vanilla/Wash.png",
        alt: "Juice Day Coconut Milk & Vanilla Body Wash",
        width: 166,
        height: 331,
      },
      {
        src: "/assets/images/brands/juiceday/body care - mango nectar & golden amber/Mist.png",
        alt: "Juice Day Mango Nectar & Golden Amber Fragrance Mist",
        width: 166,
        height: 331,
      },
      {
        src: "/assets/images/brands/juiceday/body care - pink guava & passion fruit/Butter.png",
        alt: "Juice Day Pink Guava & Passion Fruit Body Butter",
        width: 165,
        height: 331,
      },
      {
        src: "/assets/images/brand-juice-day.png",
        alt: "Juice Day Pink Guava & Passion Fruit Body Wash",
        width: 627,
        height: 480,
      },
      {
        src: "/assets/images/brands/juiceday/body care - mango nectar & golden amber/Butter.png",
        alt: "Juice Day Mango Nectar & Golden Amber Body Butter",
        width: 165,
        height: 331,
      },
      {
        src: "/assets/images/brands/juiceday/body care - coconut milk & vanilla/Mist.png",
        alt: "Juice Day Coconut Milk & Vanilla Fragrance Mist",
        width: 166,
        height: 331,
      },
      {
        src: "/assets/images/brands/juiceday/body care - mango nectar & golden amber/Wash.png",
        alt: "Juice Day Mango Nectar & Golden Amber Body Wash",
        width: 166,
        height: 331,
      },
    ],
  },
  "suzu": {
    name: "Suzu",
    tiles: [
      {
        src: "/assets/images/brands/suzu/body care - guava with passion fruit/Wash.png",
        alt: "Suzu Guava & Passion Fruit Body Wash",
        width: 166,
        height: 331,
      },
      {
        src: "/assets/images/brands/suzu/body care - strawberry with vanilla/Mist.png",
        alt: "Suzu Strawberry & Vanilla Fragrance Mist",
        width: 166,
        height: 331,
      },
      {
        src: "/assets/images/brands/suzu/body care - guava with passion fruit/Oil.png",
        alt: "Suzu Guava & Passion Fruit Body Oil",
        width: 165,
        height: 331,
      },
      {
        src: "/assets/images/brands/suzu/body care - strawberry with vanilla/Presentation.png",
        alt: "Suzu Strawberry & Vanilla Body Care Lineup",
        width: 627,
        height: 480,
      },
      {
        src: "/assets/images/brands/suzu/body care - strawberry with vanilla/Wash.png",
        alt: "Suzu Strawberry & Vanilla Body Wash",
        width: 165,
        height: 331,
      },
      {
        src: "/assets/images/brands/suzu/body care - guava with passion fruit/Mist.png",
        alt: "Suzu Guava & Passion Fruit Fragrance Mist",
        width: 166,
        height: 331,
      },
      {
        src: "/assets/images/brands/suzu/body care - strawberry with vanilla/Oil.png",
        alt: "Suzu Strawberry & Vanilla Body Oil",
        width: 166,
        height: 331,
      },
    ],
  },
};

export const portfolioTiles = portfolioBrands["natural-wunderz"].tiles;

export const portfolioFilters = [
  { id: "natural-wunderz" as BrandKey, label: "Natural Wunderz" },
  { id: "juiceday" as BrandKey, label: "Juice Day" },
  { id: "suzu" as BrandKey, label: "Suzu" },
];

/** "Why brands" fan, left to right. Offsets are from the centre card, in Figma px. */
/* Pillar icons: SVGs replace the earlier PNGs (kept commented above each line). The PNGs had empty padding,
   so `iconScale` shrinks each SVG inside the same 113x110 box to match the old icon's visible size. */
export const pillars = [
  // { label: "Quality at the Right Price.", icon: img("icon-accessible-prices.png"), x: -647, y: 173, rotate: -29.21, labelWidth: 228, size: 25 },
  { label: "Quality at the Right Price.", icon: img("1st-flower.svg"), iconScale: 0.68, x: -647, y: 173, rotate: -29.21, labelWidth: 228, size: 25 },
  // { label: "Formulation & Packaging", icon: img("icon-formula.png"), x: -330, y: 41, rotate: -15, labelWidth: 228, size: 25 },
  { label: "Formulation & Packaging", icon: img("2nd-bottle.svg"), iconScale: 0.8, x: -330, y: 41, rotate: -15, labelWidth: 228, size: 25 },
  // { label: "Manufacturers Behind the Brands", icon: img("icon-manufacturing.png"), x: 0, y: 0, rotate: 0, labelWidth: 235, size: 30 },
  { label: "Manufacturers Behind the Brands", icon: img("3rd-structure.svg"), iconScale: 0.76, x: 0, y: 0, rotate: 0, labelWidth: 235, size: 30 },
  // { label: "Built for the Shelf", icon: img("icon-clear-pov.png"), x: 330, y: 41, rotate: 15, labelWidth: 184, size: 25 },
  { label: "Built for the Shelf", icon: img("4th-people.svg"), iconScale: 0.81, x: 330, y: 41, rotate: 15, labelWidth: 184, size: 25 },
  // { label: "Speed to Market", icon: img("icon-fastest-market.png"), x: 648, y: 177, rotate: 30, labelWidth: 141, size: 25 },
  { label: "Speed to Market", icon: img("5th-shield.svg"), iconScale: 0.77, x: 648, y: 177, rotate: 30, labelWidth: 141, size: 25 },
];

/** Retailer logos: white silhouettes, sizes and vertical offsets from Figma. */
export const retailers = [
  { name: "HomeGoods", src: img("retailer-homegoods.png"), width: 240.3, height: 82.8, offset: 7.2 },
  { name: "Marshalls", src: img("retailer-marshalls.png"), width: 277.2, height: 73.2, offset: 12 },
  { name: "T.J.Maxx", src: img("retailer-tjmaxx.png"), width: 269.5, height: 73.2, offset: 12 },
  { name: "Bealls", src: img("retailer-bealls.png"), width: 206.3, height: 73.2, offset: 12 },
  { name: "Amazon", src: img("retailer-amazon.png"), width: 293.5, height: 73.2, offset: 12 },
  { name: "Burlington", src: img("retailer-burlington.png"), width: 261.9, height: 73.2, offset: 8.6 },
  { name: "Ross Dress for Less", src: img("retailer-ross.png"), width: 136, height: 58.4, offset: 14.8 },
  { name: "dd's Discounts", src: img("retailer-dds.png"), width: 134.8, height: 76.8, offset: 0 },
  // PLACEHOLDER wordmarks: swap in the official logo files from the client.
  { name: "Dollar Tree", src: img("retailer-dollar-tree-placeholder.svg"), width: 280, height: 73.5, offset: 12 },
  { name: "Walmart.com", src: img("retailer-walmart-com-placeholder.svg"), width: 300, height: 73.5, offset: 12 },
];

export const capabilities = [
  // "Product strategy",
  "Custom formulation & R&D",
  "Brand design & artwork",
  "Packaging & sourcing",
  "Manufacturing",
  "Quality control",
  // "Fulfillment & replenishment",
];

export type Testimonial = {
  quote: string;
  body: string;
  rating: string;
  author?: string;
  badge?: string;
  source?: string;
  date?: string;
  product?: string;
  image: string;
  imageAlt: string;
  /** Product photo frame and crop inside it, in Figma px / CSS percentages. */
  frame: { width: number; height: number; radius: number };
  crop: { left: string; top: string; width: string; height: string };
  /** Card tilt and the product tilt on top of it, in degrees. */
  tilt: number;
  productTilt: number;
  /** Quote mark position in the 756px card. */
  quoteAt: { x: number; y: number };
};

export const testimonials: Testimonial[] = [
  {
    quote: "Your body wash is amazing and smells so good!",
    body: "Please come out with more scents 🙏🏽 your body wash is amazing and smells so good!",
    author: "Dawndra",
    badge: "Top Reviewer",
    source: "Walmart Verified Purchase",
    date: "Nov 15, 2026",
    product: "Natural Wunderz Pomegranate & Hibiscus Body Wash",
    rating: "5.0",
    image: img("testimonial-guava.png"),
    imageAlt: "Natural Wunderz pomegranate and hibiscus exfoliating body wash",
    frame: { width: 270.72, height: 663.31, radius: 57 },
    crop: { left: "-324.93%", top: "-9.63%", width: "531.66%", height: "121.05%" },
    tilt: -2,
    productTilt: 6.37,
    quoteAt: { x: 95, y: 49 },
  },
  {
    quote: "Never reduce your bottle size, they are amazing!",
    body: "Thank you Natural Wunderz, never reduce your bottle size they are amazing!",
    author: "Chiqs",
    badge: "Top Reviewer",
    source: "Walmart Verified Purchase",
    // Was: date: "Walmart Customer", (QA: replaced with a placeholder date)
    date: "Nov 14, 2026",
    product: "Natural Wunderz Aloe & Cucumber Body Wash",
    rating: "5.0",
    image: img("testimonial-gentleman.png"),
    imageAlt: "Natural Wunderz aloe and cucumber exfoliating body wash",
    frame: { width: 249.28, height: 690.32, radius: 60 },
    crop: { left: "-74.18%", top: "-10.22%", width: "246.15%", height: "119.05%" },
    tilt: 2,
    productTilt: 5.74,
    quoteAt: { x: 115, y: 35 },
  },
  {
    quote: "Great product, packaged well with smooth delivery!",
    body: "Great product, item is as described, packaged well, quick shipping and smooth delivery.",
    author: "T",
    badge: "Top Reviewer",
    source: "Walmart Verified Purchase",
    date: "Nov 15, 2026",
    product: "Natural Wunderz Pomegranate & Hibiscus Body Wash",
    rating: "5.0",
    image: img("testimonial-guava.png"),
    imageAlt: "Natural Wunderz exfoliating body wash",
    frame: { width: 270.72, height: 663.31, radius: 57 },
    crop: { left: "-324.93%", top: "-9.63%", width: "531.66%", height: "121.05%" },
    tilt: -2,
    productTilt: 6.37,
    quoteAt: { x: 95, y: 49 },
  },
  {
    quote: "Great products and packaging with fast shipping!",
    body: "Great products, and packaging with fast shipping! The turmeric and honey formula is wonderful.",
    author: "Tarra",
    badge: "Top Reviewer",
    source: "Walmart Verified Purchase",
    date: "Nov 15, 2026",
    product: "Natural Wunderz Turmeric & Honey Body Wash",
    rating: "5.0",
    image: img("testimonial-gentleman.png"),
    imageAlt: "Natural Wunderz turmeric and honey body wash",
    frame: { width: 249.28, height: 690.32, radius: 60 },
    crop: { left: "-74.18%", top: "-10.22%", width: "246.15%", height: "119.05%" },
    tilt: 2,
    productTilt: 5.74,
    quoteAt: { x: 115, y: 35 },
  },
  {
    quote: "Fast shipping and great quality items!",
    body: "Fast shipping and great quality items. Leaves skin feeling refreshed and smooth.",
    author: "cruzmeri",
    badge: "Top Reviewer",
    source: "Walmart Verified Purchase",
    date: "Nov 13, 2026",
    product: "Natural Wunderz Turmeric & Honey Body Wash",
    rating: "5.0",
    image: img("testimonial-guava.png"),
    imageAlt: "Natural Wunderz exfoliating body wash",
    frame: { width: 270.72, height: 663.31, radius: 57 },
    crop: { left: "-324.93%", top: "-9.63%", width: "531.66%", height: "121.05%" },
    tilt: -2,
    productTilt: 6.37,
    quoteAt: { x: 95, y: 49 },
  },
  {
    quote: "Item as described and prompt shipping!",
    body: "Item as described and prompt shipping. Absolutely love using this in my everyday shower routine.",
    author: "salena",
    badge: "Top Reviewer",
    source: "Walmart Verified Purchase",
    date: "Nov 15, 2026",
    product: "Natural Wunderz Pomegranate & Hibiscus Body Wash",
    rating: "5.0",
    image: img("testimonial-gentleman.png"),
    imageAlt: "Natural Wunderz pomegranate and hibiscus body wash",
    frame: { width: 249.28, height: 690.32, radius: 60 },
    crop: { left: "-74.18%", top: "-10.22%", width: "246.15%", height: "119.05%" },
    tilt: 2,
    productTilt: 5.74,
    quoteAt: { x: 115, y: 35 },
  },
  {
    quote: "I would love a lifetime supply!",
    body: "I love all of your body washes and would love a lifetime supply.",
    author: "Renee",
    badge: "Top Reviewer",
    source: "Walmart Verified Purchase",
    date: "Sep 13, 2026",
    product: "Natural Wunderz Aloe & Cucumber Body Wash",
    rating: "5.0",
    image: img("testimonial-guava.png"),
    imageAlt: "Natural Wunderz aloe and cucumber exfoliating body wash",
    frame: { width: 270.72, height: 663.31, radius: 57 },
    crop: { left: "-324.93%", top: "-9.63%", width: "531.66%", height: "121.05%" },
    tilt: -2,
    productTilt: 6.37,
    quoteAt: { x: 95, y: 49 },
  },
  {
    quote: "Leaves my skin feeling nice and smells good too!",
    body: "I really like this product, it leaves my skin feeling nice and smells good too.",
    author: "Audra",
    badge: "Top Reviewer",
    source: "Walmart Verified Purchase",
    date: "Sep 13, 2026",
    product: "Natural Wunderz Peach & Honey Body Wash",
    rating: "5.0",
    image: img("testimonial-gentleman.png"),
    imageAlt: "Natural Wunderz peach and honey body wash",
    frame: { width: 249.28, height: 690.32, radius: 60 },
    crop: { left: "-74.18%", top: "-10.22%", width: "246.15%", height: "119.05%" },
    tilt: 2,
    productTilt: 5.74,
    quoteAt: { x: 115, y: 35 },
  },
  {
    quote: "Thanks, love the scent!",
    body: "Thanks, love the scent! Great addition to my everyday shower routine.",
    author: "Theola",
    badge: "Top Reviewer",
    source: "Walmart Verified Purchase",
    date: "Sep 21, 2026",
    product: "Natural Wunderz Aloe & Cucumber Body Wash",
    rating: "5.0",
    image: img("testimonial-guava.png"),
    imageAlt: "Natural Wunderz aloe and cucumber exfoliating body wash",
    frame: { width: 270.72, height: 663.31, radius: 57 },
    crop: { left: "-324.93%", top: "-9.63%", width: "531.66%", height: "121.05%" },
    tilt: -2,
    productTilt: 6.37,
    quoteAt: { x: 95, y: 49 },
  },
  {
    quote: "Packaged nicely & smells very good!",
    body: "Packaged nicely & on time! Smells very good! Package was set back by the door… that's wonderful.",
    author: "Kathi",
    badge: "Top Reviewer",
    source: "Walmart Verified Purchase",
    date: "Sep 18, 2026",
    product: "Natural Wunderz Aloe & Cucumber Body Wash",
    rating: "5.0",
    image: img("testimonial-gentleman.png"),
    imageAlt: "Natural Wunderz aloe and cucumber body wash",
    frame: { width: 249.28, height: 690.32, radius: 60 },
    crop: { left: "-74.18%", top: "-10.22%", width: "246.15%", height: "119.05%" },
    tilt: 2,
    productTilt: 5.74,
    quoteAt: { x: 115, y: 35 },
  },
  {
    quote: "Smells great and wonderful!",
    body: "Smells great and wonderful. The scent is refreshing and lingers nicely.",
    author: "Scorp1180",
    badge: "Top Reviewer",
    source: "Walmart Verified Purchase",
    date: "Sep 17, 2026",
    product: "Natural Wunderz Peach & Honey Body Wash",
    rating: "5.0",
    image: img("testimonial-guava.png"),
    imageAlt: "Natural Wunderz peach and honey exfoliating body wash",
    frame: { width: 270.72, height: 663.31, radius: 57 },
    crop: { left: "-324.93%", top: "-9.63%", width: "531.66%", height: "121.05%" },
    tilt: -2,
    productTilt: 6.37,
    quoteAt: { x: 95, y: 49 },
  },
  {
    quote: "You listened and I love these body scrubs!",
    body: "I suggested that the next one had to be sent in a box and you listened. Thank you this came intact and I love these body scrubs.",
    author: "wanda",
    badge: "Top Reviewer",
    source: "Walmart Verified Purchase",
    date: "Sep 14, 2026",
    product: "Natural Wunderz Aloe & Cucumber Body Wash",
    rating: "5.0",
    image: img("testimonial-gentleman.png"),
    imageAlt: "Natural Wunderz aloe and cucumber body wash",
    frame: { width: 249.28, height: 690.32, radius: 60 },
    crop: { left: "-74.18%", top: "-10.22%", width: "246.15%", height: "119.05%" },
    tilt: 2,
    productTilt: 5.74,
    quoteAt: { x: 115, y: 35 },
  },
  {
    quote: "Great product and shipping!",
    body: "Great product and shipping. Leaves my skin feeling so clean and nourished.",
    author: "betty",
    badge: "Top Reviewer",
    source: "Walmart Verified Purchase",
    date: "Sep 13, 2026",
    product: "Natural Wunderz Brown Sugar & Honey Body Wash",
    rating: "5.0",
    image: img("testimonial-guava.png"),
    imageAlt: "Natural Wunderz brown sugar and honey exfoliating body wash",
    frame: { width: 270.72, height: 663.31, radius: 57 },
    crop: { left: "-324.93%", top: "-9.63%", width: "531.66%", height: "121.05%" },
    tilt: -2,
    productTilt: 6.37,
    quoteAt: { x: 95, y: 49 },
  },
  {
    quote: "Excellent Quality, Fast Shipping!",
    body: "Excellent Quality.. fast Shipping. Exactly what I was looking for.",
    author: "Tiffany",
    badge: "Top Reviewer",
    source: "Walmart Verified Purchase",
    date: "Sep 13, 2026",
    product: "Natural Wunderz Aloe & Cucumber Body Wash",
    rating: "5.0",
    image: img("testimonial-gentleman.png"),
    imageAlt: "Natural Wunderz aloe and cucumber body wash",
    frame: { width: 249.28, height: 690.32, radius: 60 },
    crop: { left: "-74.18%", top: "-10.22%", width: "246.15%", height: "119.05%" },
    tilt: 2,
    productTilt: 5.74,
    quoteAt: { x: 115, y: 35 },
  },
  {
    quote: "Content with description, packaging and communication!",
    body: "I am quite content with the description, packaging, and communication.",
    author: "Josiah",
    badge: "Top Reviewer",
    source: "Walmart Verified Purchase",
    date: "Sep 12, 2026",
    product: "Natural Wunderz Peach & Honey Body Wash",
    rating: "5.0",
    image: img("testimonial-guava.png"),
    imageAlt: "Natural Wunderz peach and honey exfoliating body wash",
    frame: { width: 270.72, height: 663.31, radius: 57 },
    crop: { left: "-324.93%", top: "-9.63%", width: "531.66%", height: "121.05%" },
    tilt: -2,
    productTilt: 6.37,
    quoteAt: { x: 95, y: 49 },
  },
  {
    quote: "Great seller, high quality body wash!",
    body: "Great seller, received quickly in great condition. Will definitely buy again.",
    author: "John",
    badge: "Top Reviewer",
    source: "Walmart Verified Purchase",
    date: "Sep 13, 2026",
    product: "Natural Wunderz Aloe & Cucumber Body Wash",
    rating: "5.0",
    image: img("testimonial-gentleman.png"),
    imageAlt: "Natural Wunderz aloe and cucumber body wash",
    frame: { width: 249.28, height: 690.32, radius: 60 },
    crop: { left: "-74.18%", top: "-10.22%", width: "246.15%", height: "119.05%" },
    tilt: 2,
    productTilt: 5.74,
    quoteAt: { x: 115, y: 35 },
  },
];

export const socials = [
  {
    label: "support@naturalwunderz.com",
    icon: img("icon-mail.png"),
    href: "mailto:support@naturalwunderz.com"
  },
  { label: "Instagram", icon: img("icon-instagram.png"), href: "https://www.instagram.com/naturalwunderz/" },
  { label: "Facebook", icon: img("icon-facebook.png"), href: "#" },
  // { label: "Tiktok", icon: img("icon-tiktok.png"), href: "#" },
];

export const contact = {
  email: "support@naturalwunderz.com",
};

/** "Area of interest" options on the contact form; `value` is what the API receives. */
export const interestOptions = [
  { value: "brands", label: "Carrying our brands" },
  { value: "products", label: "Our products" },
  { value: "private-label", label: "Contract Manufacturing" },
  { value: "other", label: "Something else" },
] as const;

export type Interest = (typeof interestOptions)[number]["value"];
