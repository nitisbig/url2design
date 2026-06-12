import { ConversionWorkspace } from "@/components/convert/conversion-workspace";
import { ConvertUrlForm } from "@/components/convert/convert-url-form";

export default async function ConvertPage({
  searchParams,
}: {
  searchParams: Promise<{ url?: string }>;
}) {
  const { url = "" } = await searchParams;

  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Convert</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Capture a URL and export it as PNG, JPEG, HTML, Figma, or design.md.
          </p>
        </div>
        <ConvertUrlForm initialUrl={url} />
      </div>

      <div className="mt-10">
        <ConversionWorkspace initialUrl={url} />
      </div>
    </section>
  );
}
