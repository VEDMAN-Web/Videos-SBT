import type { Metadata } from "next";
import { HomeView, homeMetadata } from "@/components/site/HomeView";

export const generateMetadata = (): Promise<Metadata> => homeMetadata();

export default function Home() {
  return <HomeView />;
}
