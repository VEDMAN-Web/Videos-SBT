"use client";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { uploadImageAction } from "@/app/admin/actions";

export default function RichEditor({ html, onChange }: { html: string; onChange: (html: string) => void }) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [StarterKit.configure({ heading: { levels: [2, 3] }, link: false }), Image, Link.configure({ openOnClick: false }), Placeholder.configure({ placeholder: "Start writing. Use H2 for main sections." })],
    content: html,
    editorProps: { attributes: { class: "prose-post min-h-[420px] px-5 py-4 outline-none", "aria-label": "Post content" } },
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });
  if (!editor) return <div className="min-h-[470px] rounded-2xl border border-line-2 bg-white" />;
  const b = (label: string, on: boolean, run: () => void, title = label) => (
    <button key={title} type="button" title={title} aria-label={title} aria-pressed={on} onMouseDown={(e) => e.preventDefault()} onClick={run} className={`flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-bold ${on ? "bg-[#EDE4FF] text-violet-d" : "text-body hover:bg-mist"}`}>{label}</button>
  );
  const c = () => editor.chain().focus();
  async function addImage() {
    const input = document.createElement("input"); input.type = "file"; input.accept = "image/*";
    input.onchange = async () => { const f = input.files?.[0]; if (!f) return; const fd = new FormData(); fd.append("file", f); const r = await uploadImageAction(fd); if (!r.url) { alert(r.error || "Upload failed"); return; } const alt = prompt("Describe the image (for Google and screen readers)") || ""; c().setImage({ src: r.url, alt }).run(); };
    input.click();
  }
  function addLink() {
    const prev = editor!.getAttributes("link").href as string | undefined;
    const url = prompt("Link address", prev || "https://");
    if (url === null) return;
    if (!url) c().unsetLink().run(); else c().extendMarkRange("link").setLink({ href: url }).run();
  }
  return (
    <div className="overflow-hidden rounded-2xl border border-line-2 bg-white">
      <div role="toolbar" aria-label="Formatting" className="flex flex-wrap gap-0.5 border-b border-[#EFE9F8] bg-[#FBF9FF] p-1.5">
        {b("H2", editor.isActive("heading", { level: 2 }), () => c().toggleHeading({ level: 2 }).run(), "Heading")}
        {b("H3", editor.isActive("heading", { level: 3 }), () => c().toggleHeading({ level: 3 }).run(), "Sub-heading")}
        {b("B", editor.isActive("bold"), () => c().toggleBold().run(), "Bold")}
        {b("I", editor.isActive("italic"), () => c().toggleItalic().run(), "Italic")}
        {b("• List", editor.isActive("bulletList"), () => c().toggleBulletList().run(), "Bullet list")}
        {b("1. List", editor.isActive("orderedList"), () => c().toggleOrderedList().run(), "Numbered list")}
        {b("❝", editor.isActive("blockquote"), () => c().toggleBlockquote().run(), "Quote")}
        {b("Link", editor.isActive("link"), addLink)}
        {b("Image", false, addImage)}
        {b("↶", false, () => c().undo().run(), "Undo")}
        {b("↷", false, () => c().redo().run(), "Redo")}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
