import nodemailer from "nodemailer";
import { env } from "./env.js";

let transporter;
function getTransporter() {
  if (!env.smtp.host) return null;
  transporter ??= nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.secure,
    auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
  });
  return transporter;
}

// Replaces @lovable.dev/email-js `notifyOwner`. Never throws: the inquiry is already saved in
// MySQL, so a mail failure must not lose it or fail the visitor's request.
export async function notifyOwner(inquiry) {
  const t = getTransporter();
  if (!t) return { sent: false, reason: "SMTP not configured" };
  try {
    await t.sendMail({
      from: env.smtp.from || env.smtp.user,
      to: env.smtp.notifyTo || env.adminEmail,
      replyTo: inquiry.email,
      subject: "New Goprin Technologies inquiry",
      text: `Name: ${inquiry.full_name}\nEmail: ${inquiry.email}\nPhone: ${inquiry.phone}\nService: ${inquiry.service}\nSubject: ${inquiry.subject}\n\n${inquiry.message}`,
    });
    return { sent: true };
  } catch (err) {
    return { sent: false, reason: err instanceof Error ? err.message : "send failed" };
  }
}
