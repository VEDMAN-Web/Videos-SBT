import Link from "next/link";
export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <span className="eyebrow">404</span>
      <h1 className="m-0 font-display text-[44px] font-extrabold tracking-[-0.03em]">This page <span className="hl">got cut.</span></h1>
      <Link href="/" className="btn btn-dark min-h-12 px-6">Back to home</Link>
    </main>
  );
}
