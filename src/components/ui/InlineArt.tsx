/**
 * Renders one of the inlined decorative SVGs from ./heroArt with the classes its <img> used to have.
 * Decorative only: hidden from assistive tech and not focusable. display: contents on the wrapper, so the
 * <svg> itself is the positioned box (same as the <img> it replaces).
 */
export function InlineArt({ svg, className }: { svg: string; className: string }) {
  const html = svg.replace("<svg ", `<svg class="${className}" aria-hidden="true" focusable="false" `);
  return <span aria-hidden className="contents" dangerouslySetInnerHTML={{ __html: html }} />;
}
