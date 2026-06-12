import { Hero } from "@/components/home/hero";
import { UrlForm } from "@/components/home/url-form";
import { FeatureCards } from "@/components/home/feature-cards";

export default function HomePage() {
  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-20 sm:py-28">
      <Hero />
      <UrlForm />
      <FeatureCards />
    </section>
  );
}
