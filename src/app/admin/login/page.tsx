"use client";
import { useActionState } from "react";
import Image from "next/image";
import { login } from "../actions";

export default function Login() {
  const [state, action, pending] = useActionState(login, null as null | { error: string });
  return (
    <main className="flex min-h-screen items-center justify-center px-6" style={{ background: "radial-gradient(50% 40% at 100% 0%, #FFE6F2 0%, rgba(255,230,242,0) 70%), radial-gradient(40% 40% at 0% 100%, #EAE1FF 0%, rgba(234,225,255,0) 70%), #F6F2FC" }}>
      <form action={action} className="card flex w-full max-w-[400px] flex-col gap-4 p-8">
        <div className="flex items-center gap-2.5"><Image src="/logo.png" alt="" width={30} height={33} /><span className="flex flex-col leading-tight"><span className="font-display text-lg font-extrabold tracking-[-0.03em]">SparkBeta Videos</span><span className="text-xs text-muted">Admin</span></span></div>
        <h1 className="m-0 font-display text-[28px] font-extrabold tracking-[-0.03em]">Sign in</h1>
        <div className="flex flex-col gap-1.5"><label htmlFor="pw" className="label">Team password</label><input id="pw" name="password" type="password" required autoComplete="current-password" className="field" /></div>
        {state?.error && <p role="alert" className="m-0 rounded-xl bg-[#FFE1EF] px-3 py-2 text-sm text-pink-d">{state.error}</p>}
        <button type="submit" disabled={pending} className="btn btn-dark min-h-12 text-[15px]">{pending ? "Signing in…" : "Sign in"}</button>
      </form>
    </main>
  );
}
