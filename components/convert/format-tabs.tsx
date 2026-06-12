"use client";

import { useEffect, useState } from "react";
import { Download, ImageIcon, FileCode, Check, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { safeHost } from "@/lib/url";
import type { AssetVariant, ConversionResult, ExportFormat } from "@/lib/types";

const FORMAT_ICON: Record<ExportFormat, typeof ImageIcon> = {
  png: ImageIcon,
  jpeg: ImageIcon,
  html: FileCode,
};

export function FormatTabs({ result }: { result: ConversionResult }) {
  const defaultTab = result.assets[0]?.format ?? "png";

  return (
    <Tabs defaultValue={defaultTab} className="w-full">
      <TabsList>
        {result.assets.map((asset) => {
          const Icon = FORMAT_ICON[asset.format];
          return (
            <TabsTrigger key={asset.format} value={asset.format}>
              <Icon />
              {asset.label}
            </TabsTrigger>
          );
        })}
      </TabsList>

      {result.assets.map((asset) => (
        <TabsContent key={asset.format} value={asset.format}>
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Badge variant="success">
                  <Check className="size-3" />
                  Ready
                </Badge>
                <span>{asset.size}</span>
                {asset.dimensions && (
                  <>
                    <span aria-hidden>·</span>
                    <span>{asset.dimensions}</span>
                  </>
                )}
              </div>
              {asset.href && (
                <Button size="sm" asChild>
                  <a href={`${asset.href}?download=1`} download>
                    <Download />
                    Download {asset.label}
                  </a>
                </Button>
              )}
            </div>

            {asset.format === "html" ? (
              <HtmlPreview asset={asset} />
            ) : (
              <ScreenshotPreview asset={asset} result={result} />
            )}
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
}

function ScreenshotPreview({
  asset,
  result,
}: {
  asset: AssetVariant;
  result: ConversionResult;
}) {
  const host = safeHost(result.url);
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <div className="flex items-center gap-2 border-b border-border bg-secondary/50 px-4 py-2.5">
        <span className="flex gap-1.5">
          <span className="size-3 rounded-full bg-red-400" />
          <span className="size-3 rounded-full bg-amber-400" />
          <span className="size-3 rounded-full bg-emerald-400" />
        </span>
        <span className="ml-2 truncate rounded-md bg-background px-3 py-1 text-xs text-muted-foreground">
          {host}
        </span>
      </div>
      <div className="max-h-[32rem] overflow-auto bg-neutral-50">
        {asset.href ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={asset.href} alt={`Screenshot of ${host}`} className="block w-full" />
        ) : null}
      </div>
    </div>
  );
}

const HTML_PREVIEW_LIMIT = 12_000;

function HtmlPreview({ asset }: { asset: AssetVariant }) {
  const [html, setHtml] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!asset.href) return;
    let active = true;
    setHtml(null);
    setFailed(false);
    fetch(asset.href)
      .then((res) => {
        if (!res.ok) throw new Error("fetch failed");
        return res.text();
      })
      .then((text) => {
        if (active) setHtml(text);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [asset.href]);

  if (failed) {
    return (
      <p className="rounded-xl border border-border bg-secondary/30 p-4 text-sm text-muted-foreground">
        Couldn&apos;t load the HTML preview. Use the download button above to get the full file.
      </p>
    );
  }

  if (html === null) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-border bg-neutral-950 text-neutral-400">
        <Loader2 className="mr-2 size-4 animate-spin" />
        <span className="text-sm">Loading markup…</span>
      </div>
    );
  }

  const truncated = html.length > HTML_PREVIEW_LIMIT;
  const shown = truncated ? html.slice(0, HTML_PREVIEW_LIMIT) : html;

  return (
    <div className="space-y-2">
      <pre className="max-h-[32rem] overflow-auto rounded-xl border border-border bg-neutral-950 p-4 text-xs leading-relaxed text-neutral-100">
        <code>{shown}</code>
      </pre>
      {truncated && (
        <p className="text-xs text-muted-foreground">
          Preview truncated — download the full HTML to get the complete capture.
        </p>
      )}
    </div>
  );
}
