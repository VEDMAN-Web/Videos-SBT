import type { Metadata } from "next";
import { HomeView, homeMetadata } from "@/components/site/HomeView";

/** The home page as Meta ad visitors see it (price in the headline). Reached only through the middleware, at the address "/". */
export async function generateMetadata(): Promise<Metadata> {
  return { ...(await homeMetadata()), robots: { index: false, follow: true } };
}

export default function AdHome() {
  return <HomeView ad />;
}
