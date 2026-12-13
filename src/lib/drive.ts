import "server-only";
import { db } from "./db";
import { Lead, Setting } from "./models";
import { SITE } from "./seo";

/** Google Drive: videos uploaded in the admin go into one folder in the connected Google account. */
const KEY = "_drive"; // private settings row: { refreshToken, email, folderId }
const SCOPE = "https://www.googleapis.com/auth/drive.file openid email";
export const FOLDER_NAME = "SparkBeta Videos - Portfolio uploads";
export const REDIRECT = () => `${SITE()}/admin/drive/callback`;

type DriveAuth = { refreshToken?: string; email?: string; folderId?: string; sheetId?: string };
export const driveConfigured = () => !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

async function load(): Promise<DriveAuth> { await db(); return (((await Setting.findOne({ key: KEY }).lean()) as any)?.value as DriveAuth) || {}; }
async function store(v: DriveAuth) { await db(); await Setting.updateOne({ key: KEY }, { $set: { value: v } }, { upsert: true }); }

/** What the admin sees: connected or not, which account, the folder link. Never the token. */
export async function driveStatus() {
  if (!driveConfigured()) return { configured: false, connected: false } as const;
  const a = await load();
  return { configured: true, connected: !!a.refreshToken, email: a.email || "", folderUrl: a.folderId ? `https://drive.google.com/drive/folders/${a.folderId}` : "" } as const;
}

export function authUrl(state: string) {
  const q = new URLSearchParams({ client_id: process.env.GOOGLE_CLIENT_ID!, redirect_uri: REDIRECT(), response_type: "code", scope: SCOPE, access_type: "offline", prompt: "consent", include_granted_scopes: "true", state });
  return `https://accounts.google.com/o/oauth2/v2/auth?${q}`;
}

async function token(body: Record<string, string>) {
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: process.env.GOOGLE_CLIENT_ID!, client_secret: process.env.GOOGLE_CLIENT_SECRET!, ...body }) });
  const j = (await r.json()) as { access_token?: string; refresh_token?: string; id_token?: string; error?: string; error_description?: string };
  if (!r.ok || !j.access_token) throw new Error(j.error_description || j.error || "Google sign-in failed");
  return j;
}

/** Finish the Google sign-in: keep the refresh token and make sure the upload folder exists. */
export async function connect(code: string) {
  const j = await token({ code, grant_type: "authorization_code", redirect_uri: REDIRECT() });
  const prev = await load();
  let email = "";
  try { email = JSON.parse(Buffer.from(String(j.id_token).split(".")[1], "base64url").toString()).email || ""; } catch {}
  const refreshToken = j.refresh_token || prev.refreshToken;
  if (!refreshToken) throw new Error("Google did not give a long-term key. Remove the app's access in your Google account and connect again.");
  const sameAccount = prev.email && prev.email === email;
  await store({ refreshToken, email, folderId: sameAccount ? prev.folderId : undefined, sheetId: sameAccount ? prev.sheetId : undefined });
  await folder(j.access_token!);
}

export async function disconnect() {
  const a = await load();
  if (a.refreshToken) await fetch(`https://oauth2.googleapis.com/revoke?token=${encodeURIComponent(a.refreshToken)}`, { method: "POST" }).catch(() => {});
  await store({});
}

async function access() {
  const a = await load();
  if (!a.refreshToken) throw new Error("Google Drive is not connected. Connect it in Settings first.");
  return (await token({ refresh_token: a.refreshToken, grant_type: "refresh_token" })).access_token!;
}

async function folder(at: string) {
  const a = await load();
  if (a.folderId) {
    const r = await fetch(`https://www.googleapis.com/drive/v3/files/${a.folderId}?fields=id,trashed`, { headers: { authorization: `Bearer ${at}` } });
    if (r.ok && !((await r.json()) as { trashed?: boolean }).trashed) return a.folderId;
  }
  const r = await fetch("https://www.googleapis.com/drive/v3/files?fields=id", { method: "POST", headers: { authorization: `Bearer ${at}`, "content-type": "application/json" }, body: JSON.stringify({ name: FOLDER_NAME, mimeType: "application/vnd.google-apps.folder" }) });
  if (!r.ok) throw new Error("Could not create the Drive folder");
  const id = ((await r.json()) as { id: string }).id;
  await store({ ...a, folderId: id });
  return id;
}

const SESSION = /^https:\/\/www\.googleapis\.com\/upload\/drive\/v3\/files\?/;

/** Start a resumable upload in the folder. Returns Google's upload address for this one file. */
export async function startUpload(name: string, size: number, mime: string) {
  const at = await access();
  const parent = await folder(at);
  const r = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name", {
    method: "POST",
    headers: { authorization: `Bearer ${at}`, "content-type": "application/json; charset=UTF-8", "x-upload-content-type": mime || "video/mp4", "x-upload-content-length": String(size) },
    body: JSON.stringify({ name: name.slice(0, 200), parents: [parent] }),
  });
  const url = r.headers.get("location");
  if (!r.ok || !url) throw new Error(`Drive refused the upload (${r.status})`);
  return url;
}

/** Send one piece of the file to Google. Returns how far Google has got, or the new file id when done. */
export async function sendChunk(url: string, range: string, body: ArrayBuffer) {
  if (!SESSION.test(url)) throw new Error("Bad upload address");
  const r = await fetch(url, { method: "PUT", headers: { "content-range": range, "content-length": String(body.byteLength) }, body });
  if (r.status === 308) { const got = r.headers.get("range"); return { done: false, next: got ? Number(got.split("-")[1]) + 1 : 0 }; }
  if (r.ok) return { done: true, id: ((await r.json()) as { id: string }).id };
  throw new Error(`Drive upload failed (${r.status})`);
}

/** Let anyone with the link watch it (our player needs that) and return the share link. */
export async function finishUpload(id: string) {
  if (!/^[\w-]{10,}$/.test(id)) throw new Error("Bad file id");
  const at = await access();
  const r = await fetch(`https://www.googleapis.com/drive/v3/files/${id}/permissions`, { method: "POST", headers: { authorization: `Bearer ${at}`, "content-type": "application/json" }, body: JSON.stringify({ role: "reader", type: "anyone" }) });
  if (!r.ok) throw new Error("Uploaded, but could not share it. Open Drive and set it to 'Anyone with the link'.");
  return `https://drive.google.com/file/d/${id}/view`;
}

// ---------- Leads sheet: a Google Sheet in the same account, one row per lead ----------
const SHEET_NAME = "SparkBeta Videos - Leads";
const HEAD = ["Date (India time)", "Name", "Email", "WhatsApp", "Needs", "Footage link", "From"];
type LeadLike = { name?: string; email?: string; whatsapp?: string; need?: string; footageLink?: string; source?: string; createdAt?: Date | string };
const when = (d?: Date | string) => new Date(d || Date.now()).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
const row = (l: LeadLike) => [when(l.createdAt), l.name || "", l.email || "", l.whatsapp || "", l.need || "", l.footageLink || "", l.source || ""];
export const sheetLink = (id: string) => `https://docs.google.com/spreadsheets/d/${id}/edit`;

async function append(at: string, id: string, values: string[][]) {
  // RAW: whatever a visitor typed is stored as plain text, never run as a formula
  return fetch(`https://sheets.googleapis.com/v4/spreadsheets/${id}/values/A1:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, {
    method: "POST", headers: { authorization: `Bearer ${at}`, "content-type": "application/json" }, body: JSON.stringify({ values }),
  });
}

async function liveSheet(at: string, id?: string) {
  if (!id) return false;
  const r = await fetch(`https://www.googleapis.com/drive/v3/files/${id}?fields=id,trashed`, { headers: { authorization: `Bearer ${at}` } });
  return r.ok && !((await r.json()) as { trashed?: boolean }).trashed;
}

/** Make the leads sheet if it doesn't exist yet (filled with every lead so far), and keep its link in Settings. */
export async function ensureLeadsSheet() {
  const at = await access();
  const a = await load();
  if (await liveSheet(at, a.sheetId)) return a.sheetId!;
  const r = await fetch("https://sheets.googleapis.com/v4/spreadsheets", {
    method: "POST", headers: { authorization: `Bearer ${at}`, "content-type": "application/json" },
    body: JSON.stringify({ properties: { title: SHEET_NAME, timeZone: "Asia/Kolkata" }, sheets: [{ properties: { title: "Leads", gridProperties: { frozenRowCount: 1 } } }] }),
  });
  if (!r.ok) throw new Error(`Could not create the Google Sheet (${r.status}). Check that the Google Sheets API is turned on.`);
  const id = ((await r.json()) as { spreadsheetId: string }).spreadsheetId;
  const leads = (await Lead.find().sort({ createdAt: 1 }).lean()) as LeadLike[];
  const w = await append(at, id, [HEAD, ...leads.map(row)]);
  if (!w.ok) throw new Error(`Could not write to the Google Sheet (${w.status})`);
  const folderId = await folder(at).catch(() => "");
  if (folderId) await fetch(`https://www.googleapis.com/drive/v3/files/${id}?addParents=${folderId}&removeParents=root`, { method: "PATCH", headers: { authorization: `Bearer ${at}` } }).catch(() => {});
  await store({ ...(await load()), sheetId: id });
  await Setting.updateOne({ key: "sheetUrl" }, { $set: { value: sheetLink(id) } }, { upsert: true });
  return id;
}

/** Add one new lead to the sheet. Makes the sheet first if needed. */
export async function appendLeadRow(l: LeadLike) {
  if (!driveConfigured() || !(await load()).refreshToken) return "skipped";
  const id = await ensureLeadsSheet();
  const r = await append(await access(), id, [row(l)]);
  if (!r.ok) throw new Error(`Google Sheet ${r.status}`);
  return "sent";
}

export async function sheetStatus() {
  if (!driveConfigured()) return { on: false, url: "" };
  const a = await load();
  return { on: !!(a.refreshToken && a.sheetId), url: a.sheetId ? sheetLink(a.sheetId) : "", canCreate: !!a.refreshToken };
}
