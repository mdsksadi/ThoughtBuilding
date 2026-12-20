import nodemailer from "nodemailer";

type AccountEmailKind = "verify" | "reset";

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char] || char);
}

export async function sendAccountLinkEmail(input: {
  to: string;
  kind: AccountEmailKind;
  link: string;
}): Promise<"smtp" | "console"> {
  const { to, kind, link } = input;
  const subject = kind === "verify" ? "Verify your ThoughtBuilding email" : "Reset your ThoughtBuilding password";
  const instruction = kind === "verify" ? "Verify your email address" : "Choose a new password";
  const host = process.env.SMTP_HOST?.trim();
  if (!host) {
    if (process.env.NODE_ENV === "production") throw new Error("SMTP_HOST is required for account email delivery in production.");
    console.info(`[ThoughtBuilding ${kind === "verify" ? "email verification" : "password reset"}] ${link}`);
    return "console";
  }

  const port = Number(process.env.SMTP_PORT || 587);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("SMTP_PORT must be a valid TCP port.");
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;
  const transport = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    ...(user && pass ? { auth: { user, pass } } : {}),
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });
  const from = process.env.SMTP_FROM?.trim() || "ThoughtBuilding <no-reply@localhost>";
  const safeLink = escapeHtml(link);
  try {
    await transport.sendMail({
      from,
      to,
      subject,
      text: `${instruction}\n\nOpen this one-time link (it expires soon):\n${link}\n\nIf you did not request this, you can ignore this email.`,
      html: `<p>${instruction}.</p><p><a href="${safeLink}">Continue to ThoughtBuilding</a></p><p>This one-time link expires soon. If you did not request this, you can ignore this email.</p>`,
    });
  } finally {
    transport.close();
  }
  return "smtp";
}
