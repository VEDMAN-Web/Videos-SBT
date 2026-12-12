import Icon from "@/components/Icon";
import Help from "./Help";
export { Help };

export function TopBar({ title, crumb, sub, help, children }: { title: string; crumb: React.ReactNode; sub?: React.ReactNode; help?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="mb-[22px] flex flex-wrap items-center justify-between gap-x-6 gap-y-3.5">
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-[13px] text-muted">{crumb}</span>
        <h1 className="m-0 flex items-center gap-2.5 font-display text-[30px] font-extrabold leading-[1.1] tracking-[-0.03em]">{title}{help && <Help title={`How to use: ${title}`}>{help}</Help>}</h1>
        {sub && <span className="text-sm text-body">{sub}</span>}
      </div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </header>
  );
}

export function Chip({ children, tone = "violet" }: { children: React.ReactNode; tone?: keyof typeof TONES }) {
  const [bg, fg] = TONES[tone];
  return <span className="inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-[3px] text-xs font-bold" style={{ background: bg, color: fg }}>{children}</span>;
}
export const TONES = { violet: ["#EDE4FF", "#6D28D9"], pink: ["#FFE1EF", "#BE185D"], sky: ["#E0F2FE", "#075985"], mint: ["#DCF8EA", "#065F46"], grey: ["#F1EFF6", "#4A4466"], amber: ["#FFF4DB", "#7C4A03"] } as const;
export const STATUS_TONE: Record<string, keyof typeof TONES> = { New: "pink", Contacted: "sky", Booked: "violet", Won: "mint", Lost: "grey" };

export function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className="flex h-11 w-11 shrink-0 items-center justify-center">
      <span className={`relative block h-6 w-10 rounded-full transition-colors ${on ? "bg-[#10B981]" : "bg-[#D9D3E8]"}`}><span className={`absolute top-[3px] h-[18px] w-[18px] rounded-full bg-white shadow transition-all ${on ? "left-[19px]" : "left-[3px]"}`} /></span>
    </button>
  );
}

export function SaveButton({ state, onClick, label = "Save changes" }: { state: "idle" | "saving" | "saved" | "error"; onClick?: () => void; label?: string }) {
  return (
    <button type={onClick ? "button" : "submit"} onClick={onClick} disabled={state === "saving"} className="btn btn-dark min-h-11 px-[18px] text-sm disabled:opacity-70">
      <Icon name="check" size={16} stroke={2.2} />{state === "saving" ? "Saving…" : state === "saved" ? "Saved" : state === "error" ? "Retry save" : label}
    </button>
  );
}

export function Field({ label, id, hint, help, children }: { label: string; id: string; hint?: string; help?: React.ReactNode; children: React.ReactNode }) {
  return <div className="flex min-w-0 flex-col gap-1.5"><span className="flex items-center gap-1.5"><label htmlFor={id} className="label">{label}</label>{help && <Help title={label}>{help}</Help>}</span>{children}{hint && <span className="text-xs text-muted">{hint}</span>}</div>;
}
