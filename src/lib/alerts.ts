import "server-only";
import { Resend } from "resend";
import { GoogleAuth } from "google-auth-library";
import { appendLeadRow } from "./drive";

export type LeadInput = { name: string; email: string; whatsapp?: string; need?: string; footageLink?: string; source: string };

const lines = (l: LeadInput) => [
  `Name: ${l.name}`, `Email: ${l.email}`, `WhatsApp: ${l.whatsapp || "-"}`, `Needs: ${l.need || "-"}`, `Footage: ${l.footageLink || "-"}`, `From: ${l.source}`,
];

export async function emailAlert(l: LeadInput, to: string) {
  if (!process.env.RESEND_API_KEY || !to) return "skipped";
  const resend = new Resend(process.env.RESEND_API_KEY);
  await resend.emails.send({
    from: process.env.ALERT_FROM_EMAIL || "SparkBeta Videos <onboarding@resend.dev>", to,
    subject: `New lead: ${l.name} (${l.need || l.source})`, text: lines(l).join("\n"),
  });
  return "sent";
}

export async function whatsappAlert(l: LeadInput) {
  const phone = process.env.CALLMEBOT_PHONE, apikey = process.env.CALLMEBOT_API_KEY;
  if (!phone || !apikey) return "skipped";
  const text = encodeURIComponent(["New lead on videos.sparkbetatech.com", ...lines(l)].join("\n"));
  const res = await fetch(`https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(phone)}&text=${text}&apikey=${encodeURIComponent(apikey)}`);
  return res.ok ? "sent" : `failed ${res.status}`;
}

export async function sheetAppend(l: LeadInput) {
  const id = process.env.GOOGLE_SHEET_ID, email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL, key = process.env.GOOGLE_SERVICE_ACCOUNT_KEY;
  if (!id || !email || !key) return appendLeadRow({ ...l, createdAt: new Date() });
  const auth = new GoogleAuth({ credentials: { client_email: email, private_key: key.replace(/\\n/g, "\n") }, scopes: ["https://www.googleapis.com/auth/spreadsheets"] });
  const client = await auth.getClient();
  await client.request({
    url: `https://sheets.googleapis.com/v4/spreadsheets/${id}/values/A1:append?valueInputOption=USER_ENTERED`, method: "POST",
    data: { values: [[new Date().toISOString(), l.name, l.email, l.whatsapp || "", l.need || "", l.footageLink || "", l.source]] },
  });
  return "sent";
}
