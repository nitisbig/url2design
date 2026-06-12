"use client";

import { useState } from "react";
import { Copy, Check, Download, FileText } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { MarkdownView } from "@/components/markdown-view";
import { downloadTextFile } from "@/lib/mock/conversion";
import type { ConversionResult } from "@/lib/types";

export function DesignMdPanel({ result }: { result: ConversionResult }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(result.designMd);
      setCopied(true);
      toast.success("Copied design.md to clipboard");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Couldn't copy to clipboard");
    }
  }

  function handleDownload() {
    downloadTextFile("design.md", result.designMd);
    toast.success("design.md downloaded");
  }

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2 text-base">
          <FileText className="size-4" />
          design.md
        </CardTitle>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleCopy}>
            {copied ? <Check /> : <Copy />}
            {copied ? "Copied" : "Copy"}
          </Button>
          <Button variant="outline" size="sm" onClick={handleDownload}>
            <Download />
            Download
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="max-h-[28rem] overflow-auto rounded-xl border border-border bg-secondary/30 p-5">
          <MarkdownView content={result.designMd} />
        </div>
      </CardContent>
    </Card>
  );
}
