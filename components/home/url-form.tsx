"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Link2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { isValidUrl } from "@/lib/url";

export function UrlForm() {
  const router = useRouter();
  const [url, setUrl] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValidUrl(url)) {
      toast.error("Enter a valid URL", {
        description: "Try something like https://example.com",
      });
      return;
    }
    router.push(`/convert?url=${encodeURIComponent(url.trim())}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto mt-10 flex w-full max-w-2xl items-center gap-2 rounded-2xl border border-border bg-card p-2 shadow-sm focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background"
    >
      <div className="flex flex-1 items-center gap-2 pl-3">
        <Link2 className="size-5 shrink-0 text-muted-foreground" />
        <input
          type="text"
          inputMode="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://example.com"
          aria-label="Website URL"
          className="h-11 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
        />
      </div>
      <Button type="submit" size="lg" className="rounded-xl px-6">
        Convert Now
      </Button>
    </form>
  );
}
