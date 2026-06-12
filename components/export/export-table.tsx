"use client";

import {
  Download,
  ImageIcon,
  FileImage,
  FileCode,
  FileText,
  Figma,
} from "lucide-react";
import { toast } from "sonner";

import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MOCK_EXPORTS } from "@/lib/mock/conversion";
import type { ExportRecord } from "@/lib/types";

const FORMAT_META: Record<
  ExportRecord["format"],
  { label: string; icon: typeof ImageIcon }
> = {
  png: { label: "PNG", icon: ImageIcon },
  jpeg: { label: "JPEG", icon: FileImage },
  html: { label: "HTML", icon: FileCode },
  figma: { label: "Figma", icon: Figma },
  "design.md": { label: "design.md", icon: FileText },
};

const STATUS_VARIANT: Record<ExportRecord["status"], BadgeProps["variant"]> = {
  completed: "success",
  processing: "muted",
  failed: "outline",
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function host(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function ExportTable() {
  return (
    <Card className="overflow-hidden">
      {/* Header row */}
      <div className="hidden grid-cols-12 gap-4 border-b border-border bg-secondary/40 px-6 py-3 text-xs font-medium uppercase tracking-wide text-muted-foreground sm:grid">
        <div className="col-span-5">Source</div>
        <div className="col-span-2">Format</div>
        <div className="col-span-2">Size</div>
        <div className="col-span-2">Date</div>
        <div className="col-span-1 text-right">Status</div>
      </div>

      <ul className="divide-y divide-border">
        {MOCK_EXPORTS.map((record) => {
          const meta = FORMAT_META[record.format];
          const Icon = meta.icon;
          return (
            <li
              key={record.id}
              className="grid grid-cols-1 gap-3 px-6 py-4 transition-colors hover:bg-secondary/30 sm:grid-cols-12 sm:items-center sm:gap-4"
            >
              <div className="col-span-5 min-w-0">
                <p className="truncate text-sm font-medium text-foreground">
                  {record.title}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {host(record.url)}
                </p>
              </div>
              <div className="col-span-2 flex items-center gap-2 text-sm text-muted-foreground">
                <Icon className="size-4" />
                {meta.label}
              </div>
              <div className="col-span-2 text-sm text-muted-foreground">
                {record.size}
              </div>
              <div className="col-span-2 text-sm text-muted-foreground">
                {formatDate(record.createdAt)}
              </div>
              <div className="col-span-1 flex items-center justify-between gap-2 sm:justify-end">
                <Badge variant={STATUS_VARIANT[record.status]}>
                  {record.status}
                </Badge>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 shrink-0"
                  disabled={record.status !== "completed"}
                  onClick={() =>
                    toast.success("Re-downloading export", {
                      description: `${record.title} · ${meta.label}`,
                    })
                  }
                  aria-label={`Download ${record.title}`}
                >
                  <Download className="size-4" />
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
