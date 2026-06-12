"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Link2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { isValidUrl } from "@/lib/url";

export function ConvertUrlForm({ initialUrl = "" }: { initialUrl?: string }) {
  const router = useRouter();
  const [url, setUrl] = useState(initialUrl);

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
      className="flex w-full items-center gap-2 rounded-xl border border-border bg-card p-1.5 shadow-sm focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background sm:max-w-md"
    >
      <div className="flex flex-1 items-center gap-2 pl-2.5">
        <Link2 className="size-4 shrink-0 text-muted-foreground" />
        <input
          type="text"
          inputMode="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://example.com"
          aria-label="Website URL"
          className="h-9 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
      </div>
      <Button type="submit" size="sm" className="rounded-lg">
        Convert
      </Button>
    </form>
  );
}
