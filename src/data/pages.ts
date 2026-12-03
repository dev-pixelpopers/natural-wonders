import { img } from "@/lib/design";

/* ------------------------------------------------------------------ */
/* Brand detail pages                                                  */
/* ------------------------------------------------------------------ */

export type BrandDetail = {
  tagline: string;
  intro: string;
  story: string[];
  /** Which product categories the brand covers. */
  categories: string[];
  highlights: { title: string; body: string }[];
  /** Product photos shown in the gallery. */
  gallery: { src: string; alt: string }[];
  hero: string;
};

export const brandDetails: Record<string, BrandDetail> = {
  "natural-wunderz": {
    tagline: "Familiar ingredients. Everyday wellbeing.",
    intro:
      "Approachable care for the ingredient-conscious shopper, built around fruit, butters and milks people already know and love.",
    story: [
      "Natural Wunderz began with a simple idea: everyday beauty should feel enjoyable and uncomplicated. Every formula starts from familiar ingredients like guava, papaya, mango and coconut milk, paired with textures that make a daily routine feel like a small treat.",
      "The result is a collection of washes, lotions and treatments with a down-to-earth personality, priced to be part of every week rather than saved for special occasions.",
    ],
    categories: ["Hair Care", "Body Care", "Skin Care"],
    highlights: [
      { title: "Fruit-forward formulas", body: "Guava, papaya, passion fruit and mango paired with shea butter, oat and coconut milks." },
      { title: "Sensory first", body: "Fragrances and textures developed in-house to make daily care feel enjoyable." },
      { title: "Everyday pricing", body: "Thoughtful products that sit comfortably in a weekly shopping basket." },
    ],
    gallery: [
      { src: img("portfolio-featured.jpg"), alt: "Guava and coconut milk body lotion on white stone" },
      { src: img("portfolio-papaya-wash.jpg"), alt: "Papaya and shea butter body wash" },
      { src: img("portfolio-passion-fruit.jpg"), alt: "Passion fruit exfoliating wash" },
      { src: img("portfolio-guava-wash.jpg"), alt: "Guava exfoliating wash" },
      { src: img("portfolio-mango.jpg"), alt: "Mango and oat milk body lotion" },
      { src: img("portfolio-papaya-lotion.jpg"), alt: "Papaya and shea butter body lotion" },
    ],
    hero: img("brand-natural-wunderz.jpg"),
  },
  "gentlemen-supply": {
    tagline: "Straightforward grooming, quietly confident.",
    intro:
      "Confident care for men who appreciate a straightforward approach to grooming, from beard oils to everyday hair and body essentials.",
    story: [
      "Gentlemen Supply brings an understated character to daily rituals. The range is built around a few products that do their job well, with warm, woody fragrances and clean, practical packaging.",
      "Every product is developed specifically for men's everyday needs, so the routine stays short and the results stay consistent.",
    ],
    categories: ["Hair Care", "Body Care", "Men's Care"],
    highlights: [
      { title: "Beard & hair oils", body: "Lightweight conditioning oils that tame, soften and add a subtle finish." },
      { title: "Hair & body essentials", body: "Washes and conditioners that keep the daily routine simple." },
      { title: "Understated design", body: "Dark, refined packaging that looks at home on any shelf." },
    ],
    gallery: [
      { src: img("brand-gentlemen-supply.jpg"), alt: "Gentlemen Supply products on a wooden surface" },
      { src: img("category-mens-grooming.jpg"), alt: "Gentlemen Supply grooming collection" },
      { src: img("testimonial-gentleman.png"), alt: "Gentlemen Supply hair and beard oil" },
    ],
    hero: img("brand-gentlemen-supply.jpg"),
  },
  "juice-day": {
    tagline: "Fresh, fun and a little everyday escapism.",
    intro:
      "An upbeat take on body care for people drawn to freshness, fun and bright fruit-inspired fragrances.",
    story: [
      "Juice Day channels a fruit-stand personality into body care. Bright colours, juicy fragrances and playful names make caring for yourself feel lighthearted and full of possibility.",
      "The collection focuses on body washes, scrubs and lotions that turn an ordinary shower into a small moment of escape.",
    ],
    categories: ["Body Care", "Skin Care"],
    highlights: [
      { title: "Juicy fragrances", body: "Fruit-inspired scents developed to feel bright, fresh and fun." },
      { title: "Colourful by design", body: "Packaging made to stand out and bring energy to the shelf." },
      { title: "Shower-to-skin routine", body: "Washes, scrubs and lotions that layer together." },
    ],
    gallery: [
      { src: img("brand-juice-day.png"), alt: "Juice Day body care collection" },
      { src: img("category-body-bath.jpg"), alt: "Body and bath products" },
      { src: img("category-skin-care.jpg"), alt: "Skin care products" },
    ],
    hero: img("brand-juice-day.png"),
  },
  "suzu": {
    tagline: "Japanese-inspired elegance. Radiant, sensory body care.",
    intro:
      "Luminous body washes, silkening body oils, and fine fragrance mists inspired by Japanese aesthetics, blending delicate fruit botanicals with warm gourmand notes.",
    story: [
      "Suzu was created around the idea that daily body care can be an artful, grounding ritual. Drawing inspiration from Japanese bathing culture and minimalist aesthetics, each formulation is designed to engage the senses through delicate fruit essences, petal-soft hydration, and comforting base notes.",
      "From nourishing body oils that impart an instant golden glow to refreshing exfoliating washes and lingering fragrance mists, Suzu transforms everyday skincare into a luxurious, elevated experience.",
    ],
    categories: ["Body Care", "Skin Care"],
    highlights: [
      {
        title: "Luminous dry body oils",
        body: "Fast-absorbing, non-greasy botanical oils that deliver deep hydration and a silky, sunlit sheen.",
      },
      {
        title: "Fine fragrance layering",
        body: "Airy fragrance mists designed to layer seamlessly over washes and oils for an all-day sensory trail.",
      },
      {
        title: "Silkening body cleansers",
        body: "Gentle, hydrating cleansers infused with tropical fruit extracts and skin-softening botanicals.",
      },
    ],
    gallery: [
      {
        src: "/assets/images/brands/suzu/body care - guava with passion fruit/Presentation.png",
        alt: "Suzu Guava & Passion Fruit complete body care lineup",
      },
      {
        src: "/assets/images/brands/suzu/body care - strawberry with vanilla/Lineup.png",
        alt: "Suzu Strawberry & Vanilla trio: wash, body oil and mist",
      },
      {
        src: "/assets/images/brands/suzu/body care - guava with passion fruit/Lineup.png",
        alt: "Suzu Guava & Passion Fruit trio: wash, body oil and mist",
      },
      {
        src: "/assets/images/brands/suzu/body care - strawberry with vanilla/Oil.png",
        alt: "Suzu Strawberry & Vanilla nourishing body oil",
      },
      {
        src: "/assets/images/brands/suzu/body care - guava with passion fruit/Wash.png",
        alt: "Suzu Guava & Passion Fruit refreshing body wash",
      },
      {
        src: "/assets/images/brands/suzu/body care - strawberry with vanilla/Mist.png",
        alt: "Suzu Strawberry & Vanilla body fragrance mist",
      },
    ],
    hero: "/assets/images/brands/suzu/body care - strawberry with vanilla/Presentation.png",
  },
};

/* ------------------------------------------------------------------ */
/* About                                                               */
/* ------------------------------------------------------------------ */

export const stats = [
  { value: "30", suffix: "yrs", label: "Manufacturing experience" },
  { value: "16,000", suffix: "+", label: "US retail stores" },
  { value: "6", suffix: "", label: "Core product categories" },
  { value: "6", suffix: "", label: "Brands in our portfolio" },
];

export const values = [
  {
    title: "Thoughtful",
    body: "Every product starts with a clear consumer need and a reason to exist on the shelf.",
  },
  {
    title: "Accessible",
    body: "Quality formulas and considered packaging at prices that fit everyday routines.",
  },
  {
    title: "Integrated",
    body: "Formula, brand and manufacturing under one roof keep the vision connected to the result.",
  },
  {
    title: "Fast",
    body: "An integrated supply chain lets us scale proven products and launch new ones quickly.",
  },
];

export const milestones = [
  { year: "1990s", text: "Our founders begin manufacturing personal-care products in Southern California." },
  { year: "2000s", text: "In-house formulation and fragrance development expand the product range." },
  { year: "2010s", text: "Natural Wunderz launches, followed by a growing family of distinct brands." },
  { year: "Today", text: "Our products reach more than 16,000 US stores through leading online retailers." },
];

/* ------------------------------------------------------------------ */
/* Capabilities                                                        */
/* ------------------------------------------------------------------ */

export const capabilityDetails = [
  // {
  //   title: "Product strategy",
  //   body: "We start with the shopper and the shelf: category gaps, price architecture and the story a product needs to tell to earn its place.",
  //   points: ["Category & trend research", "Price-point planning", "Range architecture"],
  // },
  {
    title: "Custom formulation & R&D",
    body: " We develop distinctive, high-performance formulas through thoughtful research & innovation.",
    points: ["In-house chemists", "Fragrance development", "Stability & compatibility testing"],
  },
  {
    title: "Brand design & artwork",
    body: "From concept to finished product, we create brands with a clear point of view and packaging that stands out on shelf.",
    points: ["Naming & identity", "Packaging artwork", "Regulatory copy"],
  },
  {
    title: "Packaging & sourcing",
    body: "Long-standing supplier relationships give us access to quality components and ingredients at competitive costs.",
    points: ["Component sourcing", "Ingredient procurement", "Sustainable options"],
  },
  {
    title: "Manufacturing",
    body: "With decades of manufacturing experience, we produce the finished product ourselves, keeping quality, costs and timelines in our hands.",
    points: ["Batching & filling", "Scalable production runs", "Flexible minimums"],
  },
  {
    title: "Quality control",
    body: "Quality is built into every stage of production, from incoming ingredients to finished products. Our checks help ensure each product meets industry standards for consistency and performance.",
    points: ["Raw material testing", "In-process checks", "Finished-goods release"],
  },
  // {
  //   title: "Fulfillment & replenishment",
  //   body: "We ship to retailers nationwide and keep shelves stocked with dependable replenishment programs.",
  //   points: ["Retail-ready shipping", "Replenishment planning", "Nationwide distribution"],
  // },
];

/* ------------------------------------------------------------------ */
/* Contract Manufacturing                                                       */
/* ------------------------------------------------------------------ */

export const privateLabelSteps = [
  { title: "Discover", body: "Share your concept, customer and target price. We map the opportunity and recommend a direction." },
  { title: "Formulate", body: "Our chemists develop or adapt a formula and fragrance, with samples for your approval." },
  { title: "Design", body: "We create packaging and artwork that fit your brand and meet regulatory requirements." },
  { title: "Manufacture", body: "Production runs in our own facility with quality checks at every step." },
  { title: "Deliver", body: "Retail-ready product ships to your warehouse or direct to stores, with replenishment on demand." },
];

/* Icons: the "Why Work With Us?" SVGs replace the earlier PNGs (kept commented above each line); `iconScale` is the
   same visible-size correction those cards use inside a 113x110 box. */
export const privateLabelBenefits = [
  // { title: "One partner, concept to shelf", body: "Formula, packaging, production and fulfillment under one roof.", icon: img("icon-manufacturing.png") },
  { title: "One partner, concept to shelf", body: "Formula, packaging, production and fulfillment under one roof.", icon: img("3rd-structure.svg"), iconScale: 0.76 },
  // { title: "Formula & fragrance expertise", body: "A library of proven formulas plus custom development.", icon: img("icon-formula.png") },
  { title: "Formula & fragrance expertise", body: "A library of proven formulas plus custom development.", icon: img("2nd-bottle.svg"), iconScale: 0.8 },
  // { title: "Fastest to market", body: "Integrated operations shorten timelines from brief to launch.", icon: img("icon-fastest-market.png") },
  { title: "Fastest to market", body: "Integrated operations shorten timelines from brief to launch.", icon: img("5th-shield.svg"), iconScale: 0.77 },
  // { title: "Accessible pricing", body: "Manufacturer-direct costs that leave room for healthy margins.", icon: img("icon-accessible-prices.png") },
  { title: "Accessible pricing", body: "Manufacturer-direct costs that leave room for healthy margins.", icon: img("1st-flower.svg"), iconScale: 0.68 },
];

/* ------------------------------------------------------------------ */
/* Resources                                                           */
/* ------------------------------------------------------------------ */

export const resources = [
  {
    kind: "Guide",
    title: "Planning a private-label launch",
    body: "What to prepare before your first conversation: target customer, price point, volumes and timing.",
    image: img("capabilities-formulation.jpg"),
    // href: "/private-label",
    href: "/contract-manufacturing",
    cta: "Explore Contract Manufacturing",
  },
  {
    kind: "Category insight",
    title: "Why body care keeps growing",
    body: "How sensory formulas and fruit-forward fragrances are reshaping everyday body routines.",
    image: img("category-body-bath.jpg"),
    href: "/products#body-care",
    cta: "See Body Care",
  },
  {
    kind: "Retail",
    title: "Building a range for off-price retail",
    body: "Pack sizes, price architecture and shelf presence for value-driven retailers.",
    image: img("category-hair-care.jpg"),
    href: "/brands",
    cta: "Meet Our Brands",
  },
];

export const faqs = [
  {
    q: "Do you work with retailers who want to carry your brands?",
    a: "Yes. Our brands are carried by leading online retailers across the US. Get in touch and our team will share line sheets, pricing and availability.",
  },
  {
    q: "What are your minimum order quantities for Contract Manufacturing?",
    a: "Minimums depend on the product, packaging and whether we use an existing or custom formula. We will recommend options that fit your launch plans during discovery.",
  },
  {
    q: "How long does it take to develop a new product?",
    a: "Using an existing formula, products can move from approval to shelf in a matter of weeks. Custom formulation and packaging typically add a few months for development and testing.",
  },
  {
    q: "Which categories do you manufacture?",
    a: "We develop across body & bath, hair care, men's grooming, skin care, fragrance mists and lotions & butters, including washes, lotions, oils, shampoos, conditioners and treatments.",
  },
  {
    q: "Where are your products made?",
    a: "Natural Wunderz is a Southern California beauty company. We manufacture our products ourselves, which keeps quality and timelines in our hands.",
  },
  {
    q: "Can you handle fulfillment and replenishment?",
    a: "Yes. We ship retail-ready product nationwide and offer replenishment programs to keep shelves stocked.",
  },
];
