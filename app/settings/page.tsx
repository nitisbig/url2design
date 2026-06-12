import { SettingsForm } from "@/components/settings/settings-form";

export default function SettingsPage() {
  return (
    <section className="mx-auto w-full max-w-3xl px-6 py-12">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Configure export defaults and integrations.
        </p>
      </div>

      <div className="mt-8">
        <SettingsForm />
      </div>
    </section>
  );
}
