import { DesignDocsViewer } from "@/components/design-docs/design-docs-viewer";
import { generateDesignMd } from "@/lib/mock/design-md";

const SAMPLE = generateDesignMd({
  url: "https://stripe.com",
  title: "Stripe",
  description:
    "A captured snapshot of Stripe's landing experience, decomposed into reusable design assets and tokens.",
  palette: ["#635BFF", "#0A2540", "#FFFFFF", "#425466", "#ADADAD"],
});

export default function DesignDocsPage() {
  return (
    <section className="mx-auto w-full max-w-4xl px-6 py-12">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Design Docs</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          A structured markdown brief generated from a captured page — ready to
          hand to an AI agent or a developer.
        </p>
      </div>

      <div className="mt-8">
        <DesignDocsViewer content={SAMPLE} />
      </div>
    </section>
  );
}
