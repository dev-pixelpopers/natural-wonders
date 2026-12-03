import { Fragment } from "react";

/** Text whose "\n" line breaks (as typed in the CMS) render as <br />. */
export function Lines({ text }: { text: string | null | undefined }) {
  const parts = String(text ?? "").split(/\r?\n/);
  return (
    <>
      {parts.map((part, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {part}
        </Fragment>
      ))}
    </>
  );
}
