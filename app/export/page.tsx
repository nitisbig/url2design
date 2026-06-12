import { ExportTable } from "@/components/export/export-table";

export default function ExportPage() {
  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-12">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Export history</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Every asset you&apos;ve generated, ready to re-download or send onward.
        </p>
      </div>

      <div className="mt-8">
        <ExportTable />
      </div>
    </section>
  );
}
