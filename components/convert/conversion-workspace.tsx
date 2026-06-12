"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Link2, Loader2, AlertCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { FormatTabs } from "@/components/convert/format-tabs";
import { FigmaExportCard } from "@/components/convert/figma-export-card";
import { DesignMdPanel } from "@/components/convert/design-md-panel";
import { convertUrl, ConversionError } from "@/lib/api/conversion";
import { isValidUrl } from "@/lib/url";
import { loadSettings } from "@/lib/settings";
import type { ConversionResult, ConversionStatus } from "@/lib/types";

export function ConversionWorkspace({ initialUrl }: { initialUrl: string }) {
  const [status, setStatus] = useState<ConversionStatus>("idle");
  const [result, setResult] = useState<ConversionResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");

  useEffect(() => {
    if (!initialUrl) {
      setStatus("idle");
      return;
    }
    if (!isValidUrl(initialUrl)) {
      setErrorMessage("That URL looks invalid — try a full address like https://example.com.");
      setStatus("error");
      return;
    }

    let active = true;
    setStatus("converting");
    setResult(null);
    setErrorMessage("");

    const { scale, fullPage } = loadSettings();
    convertUrl(initialUrl, { scale, fullPage })
      .then((res) => {
        if (!active) return;
        setResult(res);
        setStatus("done");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setErrorMessage(
          err instanceof ConversionError ? err.message : "Something went wrong during conversion."
        );
        setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [initialUrl]);

  if (status === "idle") {
    return <EmptyState />;
  }

  if (status === "error") {
    return <ErrorState url={initialUrl} message={errorMessage} />;
  }

  return (
    <div className="space-y-8">
      <UrlBar url={initialUrl} converting={status === "converting"} />

      {status === "converting" && <ConvertingSkeleton />}

      {status === "done" && result && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <Card>
              <CardContent className="pt-6">
                <FormatTabs result={result} />
              </CardContent>
            </Card>
          </div>
          <div className="space-y-8 lg:col-span-2">
            <FigmaExportCard result={result} />
            <DesignMdPanel result={result} />
          </div>
        </div>
      )}
    </div>
  );
}

function UrlBar({ url, converting }: { url: string; converting: boolean }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-sm">
      <Link2 className="size-4 shrink-0 text-muted-foreground" />
      <span className="flex-1 truncate text-sm text-foreground">{url}</span>
      {converting ? (
        <span className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Converting…
        </span>
      ) : (
        <span className="text-sm font-medium text-emerald-600">Converted</span>
      )}
    </div>
  );
}

function ConvertingSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
      <div className="lg:col-span-3">
        <Card>
          <CardContent className="space-y-4 pt-6">
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-80 w-full" />
          </CardContent>
        </Card>
      </div>
      <div className="space-y-8 lg:col-span-2">
        <Card>
          <CardContent className="space-y-3 pt-6">
            <Skeleton className="size-10 rounded-xl" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-3 pt-6">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-48 w-full" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <Card>
      <CardContent className="flex flex-col items-center py-16 text-center">
        <span className="flex size-12 items-center justify-center rounded-xl border border-border bg-secondary">
          <Link2 className="size-5 text-muted-foreground" />
        </span>
        <h2 className="mt-4 text-lg font-semibold">No URL to convert yet</h2>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          Head back home and enter a website URL to generate design assets.
        </p>
        <Button asChild className="mt-6">
          <Link href="/">Enter a URL</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

function ErrorState({ url, message }: { url: string; message: string }) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center py-16 text-center">
        <span className="flex size-12 items-center justify-center rounded-xl border border-destructive/20 bg-destructive/10">
          <AlertCircle className="size-5 text-destructive" />
        </span>
        <h2 className="mt-4 text-lg font-semibold">Conversion couldn&apos;t complete</h2>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          {message || "Something went wrong."}
        </p>
        {url && (
          <p className="mt-2 max-w-sm truncate font-mono text-xs text-muted-foreground">{url}</p>
        )}
        <Button asChild className="mt-6">
          <Link href="/">Try another URL</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
