"use client";
import { useState } from "react";
import Icon from "@/components/Icon";
import { Help } from "./ui";
import { disconnectDrive } from "@/app/admin/actions";

export default function DriveCard({ status, notice }: { status: { configured: boolean; connected: boolean; email?: string; folderUrl?: string }; notice?: { ok: boolean; text: string } }) {
  const [st, setSt] = useState(status);
  return (
    <section className="card mb-5 flex flex-col gap-3 p-5">
      <h2 className="m-0 flex items-center gap-2 font-display text-lg font-extrabold tracking-[-0.02em]">Google Drive for video uploads <Help title="Google Drive">Videos uploaded in Portfolio go into one folder in this Google Drive. The site plays them from there, so your server stays light.<br /><b>Connect</b> opens Google: pick the account and press Allow. The site can only see files it uploads, nothing else in your Drive.<br /><b>Open folder</b> shows the uploaded videos. Don&apos;t delete videos there that are still on the site.</Help></h2>
      {notice && <p role="status" className={`m-0 rounded-xl px-3 py-2 text-sm font-medium ${notice.ok ? "bg-[#DCF8EA] text-[#065F46]" : "bg-[#FFE4EF] text-pink-d"}`}>{notice.text}</p>}
      {!st.configured ? <p className="m-0 text-sm text-body">Not set up on the server yet.</p> : st.connected ? (
        <>
          <p className="m-0 flex flex-wrap items-center gap-2 text-sm text-body"><span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCF8EA] px-2.5 py-1 text-xs font-bold text-[#065F46]"><Icon name="check" size={12} stroke={3} />Connected</span>{st.email && <span className="break-all">{st.email}</span>}</p>
          <div className="flex flex-wrap gap-2">
            {st.folderUrl && <a href={st.folderUrl} target="_blank" rel="noopener" className="btn btn-soft min-h-11 px-4 text-sm no-underline"><Icon name="ext" size={16} />Open folder</a>}
            <a href="/admin/drive/connect" className="btn btn-soft min-h-11 px-4 text-sm no-underline">Reconnect</a>
            <button type="button" onClick={async () => { if (!confirm("Disconnect Google Drive? Videos already uploaded keep playing. New uploads stop until you connect again.")) return; await disconnectDrive(); setSt({ ...st, connected: false, email: "", folderUrl: "" }); }} className="btn min-h-11 px-4 text-sm text-pink-d">Disconnect</button>
          </div>
        </>
      ) : (
        <>
          <p className="m-0 text-sm text-body">Not connected. Connect once so admins can upload video files straight from Portfolio.</p>
          <a href="/admin/drive/connect" className="btn btn-dark min-h-11 self-start px-4 text-sm no-underline"><Icon name="ext" size={16} />Connect Google Drive</a>
        </>
      )}
    </section>
  );
}
