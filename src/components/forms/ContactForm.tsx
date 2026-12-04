"use client";

import Image from "next/image";
import { useState } from "react";
import type { pageDefaults } from "@/content/defaults";
import { validateContact, type FieldErrors } from "@/lib/contact";

/** The form's copy and "Area of interest" choices (CMS → Shared sections → Contact form). */
export type ContactFormCopy = (typeof pageDefaults)["shared"]["sections"]["contact_form"]["content"];
import { img } from "@/lib/design";

const fieldClass =
  "block w-full border-b-2 bg-transparent pb-[14px] text-[clamp(16px,1.0417vw,20px)] leading-none tracking-[-0.03em] text-forest placeholder:text-forest focus:border-forest";

/* Visible field labels (WCAG 3.3.2): the placeholders used to be the only visible labels and vanished on typing. */
const labelClass = "mb-[10px] block text-[13px] leading-[1.3] font-medium tracking-[0.08em] text-forest/85 uppercase";

type Status = { state: "idle" | "sending" | "sent" } | { state: "error"; message: string };

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <span id={id} className="mt-2 block text-[14px] leading-[1.3] text-[#a3412f]">
      {message}
    </span>
  );
}

export function ContactForm({ defaultInterest, copy }: { defaultInterest?: string; copy: ContactFormCopy }) {
  const interests = copy.interests;
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>({ state: "idle" });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const values = Object.fromEntries(new FormData(form)) as Record<string, string>;

    const check = validateContact(values, interests);
    setErrors(check.errors);
    if (!check.ok) {
      setStatus({ state: "idle" });
      // Move focus to the first field with an error so keyboard and screen-reader users land on it
      const first = Object.keys(check.errors)[0];
      if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setStatus({ state: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, page: window.location.pathname }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; errors?: FieldErrors };
      if (!res.ok || !json.ok) {
        if (json.errors) setErrors(json.errors);
        setStatus({ state: "error", message: json.error ?? "Something went wrong. Please try again." });
        return;
      }
      form.reset();
      setStatus({ state: "sent" });
    } catch {
      setStatus({ state: "error", message: "Network error. Please check your connection and try again." });
    }
  }

  const border = (field: keyof FieldErrors) => (errors[field] ? "border-[#a3412f]" : "border-forest/60");
  const describedBy = (field: keyof FieldErrors) => (errors[field] ? `${field}-error` : undefined);

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      // QA 1366/1280: the form (beside the panel copy from xl) was too tall for laptop screens; between xl and 1440px its
      // padding, field spacing and message box are tighter (the max-[1440px] classes). Was the same classes without them.
      className="relative rounded-[8px] border border-white bg-paper px-6 pt-[clamp(32px,2.5521vw,49px)] pb-[clamp(32px,2.3959vw,46px)] text-forest sm:pr-[clamp(24px,2.6563vw,51px)] sm:pl-[clamp(24px,2.7605vw,53px)] xl:max-[1440px]:pt-7 xl:max-[1440px]:pb-7"
    >
      <h3 className="text-[clamp(32px,3.44vw,66px)] leading-[1.15] tracking-[-1.12px] sm:whitespace-nowrap">
        <span className="block font-medium">{copy.heading_line_1}</span>
        <span className="block font-light">{copy.heading_line_2}</span>
      </h3>

      {status.state === "sent" ? (
        <div role="status" tabIndex={-1} ref={(el) => el?.focus()} className="mt-[clamp(32px,2.5521vw,49px)] flex min-h-[clamp(300px,19.7917vw,380px)] flex-col items-start justify-center gap-[clamp(16px,1.25vw,24px)]">
          <span className="flex size-[clamp(48px,3.3334vw,64px)] items-center justify-center rounded-full bg-sage text-[clamp(22px,1.5625vw,30px)] text-white" aria-hidden>✓</span>
          <p className="max-w-[460px] text-[clamp(18px,1.25vw,24px)] leading-[1.3] tracking-[-0.02em]">
            {copy.success_message}
          </p>
          <button
            type="button"
            onClick={() => setStatus({ state: "idle" })}
            className="text-[16px] underline underline-offset-4 hover:text-sage-ink"
          >
            {copy.send_another_label}
          </button>
        </div>
      ) : (
        <>
          {/* Honeypot, hidden from people and assistive tech */}
          <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label>
              Website
              <input type="text" name="company_website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>

          <p className="mt-[clamp(16px,1.25vw,24px)] text-[15px] text-forest/85">{copy.required_note}</p>
          <div className="mt-[clamp(20px,1.7188vw,33px)] flex flex-col gap-[clamp(28px,2.5521vw,49px)] xl:max-[1440px]:gap-5">
            <label className="block">
              {/* <span className="sr-only">Name</span> */}
              <span className={labelClass}>{copy.name_label}</span>
              <input
                type="text"
                name="name"
                // placeholder="Name"
                autoComplete="name"
                required
                aria-invalid={!!errors.name}
                aria-describedby={describedBy("name")}
                className={`${fieldClass} ${border("name")}`}
              />
              <FieldError id="name-error" message={errors.name} />
            </label>
            <label className="block">
              {/* <span className="sr-only">Company Email</span> */}
              <span className={labelClass}>{copy.email_label}</span>
              <input
                type="email"
                name="email"
                // placeholder="Company Email"
                autoComplete="email"
                required
                aria-invalid={!!errors.email}
                aria-describedby={describedBy("email")}
                className={`${fieldClass} ${border("email")}`}
              />
              <FieldError id="email-error" message={errors.email} />
            </label>
            <label className="relative block">
              {/* <span className="sr-only">Area of Interest</span> */}
              <span className={labelClass}>{copy.interest_label}</span>
              <select
                name="interest"
                defaultValue={defaultInterest && interests.some((o) => o.value === defaultInterest) ? defaultInterest : ""}
                required
                aria-invalid={!!errors.interest}
                aria-describedby={describedBy("interest")}
                className={`${fieldClass} ${border("interest")} appearance-none pr-10`}
              >
                <option value="" disabled>
                  {copy.interest_placeholder}
                </option>
                {interests.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <Image
                src={img("chevron-down.svg")}
                alt=""
                width={21}
                height={12}
                // top-[3px] before the visible label sat above the select
                className="pointer-events-none absolute top-[30px] right-[13px] h-[12px] w-[21px]"
              />
              <FieldError id="interest-error" message={errors.interest} />
            </label>
            <label className="block">
              {/* <span className="sr-only">Message</span> */}
              <span className={labelClass}>{copy.message_label}</span>
              <textarea
                name="message"
                rows={3}
                placeholder={copy.message_placeholder}
                required
                aria-invalid={!!errors.message}
                aria-describedby={describedBy("message")}
                className={`${fieldClass} ${border("message")} h-[clamp(88px,5.7292vw,110px)] resize-none xl:max-[1440px]:h-[72px]`}
              />
              <FieldError id="message-error" message={errors.message} />
            </label>
          </div>

          {status.state === "error" && (
            <p role="alert" className="mt-6 rounded-[6px] bg-[#a3412f]/10 px-4 py-3 text-[15px] text-[#a3412f]">
              {status.message}
            </p>
          )}

          <button
            type="submit"
            disabled={status.state === "sending"}
            className="mt-[clamp(24px,1.9271vw,37px)] xl:max-[1440px]:mt-5 h-[clamp(44px,2.6563vw,51px)] min-w-[clamp(120px,7.6042vw,146px)] rounded-[6px] bg-sage-ink px-6 font-[Helvetica,Arial,sans-serif] text-[clamp(16px,1.0417vw,20px)] leading-none text-white capitalize transition-colors hover:bg-forest disabled:cursor-wait disabled:opacity-70"
          >
            {status.state === "sending" ? copy.sending_label : copy.submit_label}
          </button>
        </>
      )}
    </form>
  );
}
