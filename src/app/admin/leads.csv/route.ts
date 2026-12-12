import { requireAdmin } from "@/lib/auth";
import { db, hasDb } from "@/lib/db";
import { Lead } from "@/lib/models";

// Quote every cell and neutralise spreadsheet formulas.
const cell = (v: unknown) => { let s = String(v ?? ""); if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; return `"${s.replace(/"/g, '""')}"`; };

export async function GET() {
  await requireAdmin();
  const rows: any[] = hasDb() ? (await db(), await Lead.find().sort({ createdAt: -1 }).lean()) : [];
  const head = ["Date", "Name", "Email", "WhatsApp", "Needs", "Footage link", "Came from", "Status", "Notes"];
  const body = rows.map((l) => [new Date(l.createdAt).toISOString(), l.name, l.email, l.whatsapp, l.need, l.footageLink, l.source, l.status, l.notes].map(cell).join(","));
  return new Response([head.map(cell).join(","), ...body].join("\r\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="sparkbeta-leads-${new Date().toISOString().slice(0, 10)}.csv"` },
  });
}
