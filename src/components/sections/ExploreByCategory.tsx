import Link from "next/link";
import type { CategoryProduct } from "@/data/categoryProducts";
import type { Category } from "@/data/content";
import { Lines } from "@/components/ui/Lines";

type ExploreByCategoryProps = {
  /**
   * Wrap the block in its own page-width section with side padding (default).
   * Pass `false` when it sits inside something that already has that padding,
   * such as the CategoriesCatalog section.
   */
  contained?: boolean;
  /** Spacing / divider classes on the block itself. */
  className?: string;
  categories: Pick<Category, "slug" | "title" | "description">[];
  products: Pick<CategoryProduct, "categorySlug">[];
  /** Copy: CMS → Pages → Categories → Explore by category. */
  copy: { eyebrow: string; title: string; intro: string; card_link: string };
};

/**
 * "Category Architecture / Explore By Category": a card per product category with its
 * product count, linking to that category's page. Originally part of CategoriesCatalog.
 */
export function ExploreByCategory({ contained = true, className = "pt-[clamp(22px,2.0834vw,40px)]", categories, products: categoryProducts, copy }: ExploreByCategoryProps) {
  const block = (
    <div className={className}>
      <div className="text-center">
        <span className="font-gotham text-[13px] font-semibold tracking-[0.16em] text-mint uppercase">
          {copy.eyebrow}
        </span>
        <h2 className="mt-4 font-valturin text-[clamp(2.25rem,4.5vw,4.5rem)] leading-[0.94] text-cream uppercase">
          <Lines text={copy.title} />
        </h2>
        <p className="mx-auto mt-4 max-w-[680px] text-lead text-cream/80">
          {copy.intro}
        </p>
      </div>

      {/* Was: md:grid-cols-2 lg:grid-cols-3. QA 1024: three cards were too narrow for "Browse Category Page →", so 3 per row from 1025px. */}
      <div className="mt-[clamp(31px,2.9167vw,56px)] grid grid-cols-1 gap-[clamp(16px,1.25vw,24px)] min-[768px]:grid-cols-2 min-[1025px]:grid-cols-3">
        {categories.map((cat, idx) => {
          const count = categoryProducts.filter((p) => p.categorySlug === cat.slug).length;
          return (
            <Link
              key={cat.slug}
              href={`/categories/${cat.slug}`}
              className="group flex flex-col justify-between rounded-[28px] border border-white/20 bg-sand p-[clamp(28px,1.6667vw,32px)] text-forest shadow-md transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-gotham text-[12px] font-medium tracking-[0.14em] text-sage-ink uppercase">
                    Category {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="rounded-full bg-forest/10 px-2.5 py-0.5 font-gotham text-[11px] font-semibold text-forest">
                    {count} Products
                  </span>
                </div>

                <h3 className="mt-[clamp(16px,1.0417vw,20px)] font-valturin text-[clamp(30px,1.7709vw,34px)] leading-[0.92] text-forest uppercase">
                  {cat.title}
                </h3>

                <p className="mt-3 text-[15px] leading-[1.4] text-forest/80">
                  {cat.description}
                </p>
              </div>

              {/* Was: flex items-center justify-between border-t …; the link text could break before its arrow */}
              <div className="mt-[clamp(18px,1.6667vw,32px)] flex items-center justify-between gap-3 border-t border-forest/10 pt-4">
                <span className="text-[14px] font-semibold whitespace-nowrap text-forest group-hover:text-sage-ink">
                  {copy.card_link}
                </span>
                <span className="shrink-0 text-[12px] text-forest/85 uppercase">
                  Explore
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );

  if (!contained) return block;

  return (
    <section className="px-gutter-x">
      <div className="mx-auto max-w-[1600px]">{block}</div>
    </section>
  );
}
