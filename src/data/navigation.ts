export type NavLink = { label: string; href: string };

/** Primary site pages, in menu order. */
export const mainNav: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Our Brands", href: "/brands" },
  { label: "Categories", href: "/categories" },
  { label: "Products", href: "/products" },
  { label: "Capabilities", href: "/capabilities" },
  // { label: "Contract Manufacturing", href: "/Contract Manufacturing" },
  { label: "Contract Manufacturing", href: "/contract-manufacturing" },
  { label: "Resources", href: "/resources" },
  { label: "Contact", href: "/contact" },
];

/** Footer columns, as laid out in Figma. */
export const footerNav: NavLink[][] = [
  [
    { label: "About Us", href: "/about" },
    { label: "Our Brands", href: "/brands" },
    { label: "Categories", href: "/categories" },
    { label: "Products", href: "/products" },
  ],
  [
    // { label: "Contract Manufacturing", href: "/Contract Manufacturing" },
    { label: "Contract Manufacturing", href: "/contract-manufacturing" },
    { label: "Resources", href: "/resources" },
    { label: "Capabilities", href: "/capabilities" },
    { label: "Contact", href: "/contact" },
    
  ],
];

export const legalNav: NavLink[] = [
  { label: "Terms", href: "/terms" },
  { label: "Privacy", href: "/privacy" },
  { label: "Returns", href: "/returns" },
  { label: "Cookies", href: "/cookies" },
  { label: "Accessibility", href: "/accessibility" },
];
