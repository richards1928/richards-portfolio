import { NextResponse } from "next/server";
import {
  buildContactMailtoUrl,
  CONTACT_EMAIL,
  contactSchema,
  type ContactFieldErrors,
} from "@/lib/contactSchema";

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const parsed = contactSchema.safeParse(rawBody);
  if (!parsed.success) {
    const fieldErrors: ContactFieldErrors = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof ContactFieldErrors | undefined;
      if (key && !fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return NextResponse.json(
      {
        ok: false,
        error: "Please fix the highlighted fields and try again.",
        fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const mailtoUrl = buildContactMailtoUrl(data);
  const resendApiKey = process.env.RESEND_API_KEY?.trim();

  // Graceful fallback when RESEND_API_KEY is not configured
  if (!resendApiKey) {
    return NextResponse.json(
      {
        ok: true,
        mode: "mailto",
        mailtoUrl,
        message: "Opening your email client with your message pre-filled.",
      },
      { status: 200 }
    );
  }

  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    "Richards Portfolio <onboarding@resend.dev>";
  const toEmail = process.env.CONTACT_TO_EMAIL?.trim() || CONTACT_EMAIL;

  const textBody = [
    `New inquiry from richardsdakarapu.com`,
    ``,
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    `Budget: ${data.budget}`,
    ``,
    `What they're building:`,
    data.project,
  ].join("\n");

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #29251F; background: #F5F0E8; padding: 24px;">
      <div style="max-width: 600px; margin: 0 auto; background: #FFFCF7; border: 1px solid #DDD4C8; border-radius: 16px; padding: 28px;">
        <p style="font-family: monospace; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: #722F42; margin: 0 0 8px;">
          Portfolio Project Inquiry
        </p>
        <h1 style="font-size: 22px; margin: 0 0 20px; color: #29251F;">
          ${escapeHtml(data.name)} reached out
        </h1>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 14px;">
          <tr>
            <td style="padding: 8px 0; color: #564E46; width: 120px;">From</td>
            <td style="padding: 8px 0; color: #29251F; font-weight: 600;">${escapeHtml(data.name)} (${escapeHtml(data.email)})</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #564E46;">Budget range</td>
            <td style="padding: 8px 0; color: #722F42; font-weight: 600;">${escapeHtml(data.budget)}</td>
          </tr>
        </table>
        <div style="padding: 16px; background: #F5F0E8; border-radius: 10px; border: 1px solid #DDD4C8;">
          <p style="font-family: monospace; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #564E46; margin: 0 0 8px;">
            What they are building
          </p>
          <p style="margin: 0; white-space: pre-wrap; line-height: 1.6; font-size: 15px; color: #29251F;">${escapeHtml(data.project)}</p>
        </div>
      </div>
    </div>
  `.trim();

  try {
    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: data.email,
        subject: `Portfolio inquiry: ${data.name} (${data.budget})`,
        text: textBody,
        html: htmlBody,
      }),
    });

    if (!resendRes.ok) {
      const detail = await resendRes.text().catch(() => "");
      console.error("Resend API error:", resendRes.status, detail);
      return NextResponse.json(
        {
          ok: false,
          error:
            "Email delivery is temporarily unavailable. You can still send your message directly via email below.",
          mailtoUrl,
        },
        { status: 502 }
      );
    }

    const result = (await resendRes.json().catch(() => ({}))) as { id?: string };
    return NextResponse.json(
      {
        ok: true,
        mode: "resend",
        id: result.id ?? null,
        message: "Thanks — your message has been sent. I'll reply within 24 hours.",
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("Contact route network error:", err);
    return NextResponse.json(
      {
        ok: false,
        error:
          "Could not reach the email service. You can send your message directly via email instead.",
        mailtoUrl,
      },
      { status: 502 }
    );
  }
}
