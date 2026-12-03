import nodemailer from "nodemailer";
import { CMS_API, postToCms } from "@/lib/cms";
import { getShared } from "@/lib/content";
import { interestLabel, validateContact } from "@/lib/contact";

export const runtime = "nodejs";

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function getTransport() {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) return null;
  return {
    user,
    transporter: nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass },
    }),
  };
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const input = (body ?? {}) as Record<string, unknown>;
  const interests = (await getShared()).contact_form?.interests ?? [];
  const { data, errors, ok } = validateContact(input, interests);

  // Bots fill the hidden field: pretend it worked and drop the message.
  if (data.company_website) return Response.json({ ok: true });

  if (!ok) {
    return Response.json({ ok: false, error: "Please check the highlighted fields.", errors }, { status: 422 });
  }

  // With the CMS connected, the inquiry is saved there (Inbox → Inquiries) and the
  // CMS emails the team with the SMTP account from Site settings → Email.
  if (CMS_API) {
    const page = typeof input.page === "string" ? input.page.slice(0, 255) : null;
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
    const result = await postToCms("/contact", { ...data, page }, ip);
    if (result && result.status < 500) {
      if (result.status === 429) {
        return Response.json(
          { ok: false, error: "You’ve sent a few messages in a row — please wait a minute and try again." },
          { status: 429 },
        );
      }
      return Response.json(result.body, { status: result.status === 201 ? 200 : result.status });
    }
    // CMS unreachable: fall through and email the inquiry directly so it isn't lost.
    console.error("[contact] CMS unavailable, falling back to email.");
  }

  const transport = getTransport();
  if (!transport) {
    console.error("[contact] GMAIL_USER / GMAIL_APP_PASSWORD are not set in the environment.");
    return Response.json(
      { ok: false, error: "Our contact form is temporarily unavailable. Please email us directly." },
      { status: 500 },
    );
  }

  const to = process.env.CONTACT_TO_EMAIL || transport.user;
  const interest = interestLabel(data.interest, interests);
  const rows: [string, string][] = [
    ["Name", data.name],
    ["Email", data.email],
    ["Area of interest", interest],
  ];

  try {
    await transport.transporter.sendMail({
      from: `"Natural Wunderz Website" <${transport.user}>`,
      to,
      replyTo: { name: data.name, address: data.email },
      subject: `New inquiry: ${interest} from ${data.name}`,
      text: `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nMessage:\n${data.message}`,
      html: `
        <div style="font-family:Arial,sans-serif;color:#404b43;max-width:600px">
          <h2 style="margin:0 0 16px">New website inquiry</h2>
          <table cellpadding="6" style="border-collapse:collapse">
            ${rows.map(([k, v]) => `<tr><td style="font-weight:bold;padding-right:16px">${k}</td><td>${escape(v)}</td></tr>`).join("")}
          </table>
          <h3 style="margin:24px 0 8px">Message</h3>
          <p style="white-space:pre-wrap;margin:0">${escape(data.message)}</p>
        </div>`,
    });
  } catch (err) {
    console.error("[contact] Failed to send email:", err);
    return Response.json(
      { ok: false, error: "We couldn’t send your message right now. Please try again shortly." },
      { status: 502 },
    );
  }

  return Response.json({ ok: true });
}
