"use client";

import { useState } from "react";
import { Copy, Check, Download } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MarkdownView } from "@/components/markdown-view";
import { downloadTextFile } from "@/lib/mock/conversion";

export function DesignDocsViewer({ content }: { content: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      toast.success("Copied design.md to clipboard");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Couldn't copy to clipboard");
    }
  }

  function handleDownload() {
    downloadTextFile("design.md", content);
    toast.success("design.md downloaded");
  }

  return (
    <Card>
      <div className="flex items-center justify-between border-b border-border px-6 py-3">
        <span className="font-mono text-sm text-muted-foreground">
          design.md
        </span>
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
      </div>
      <CardContent className="pt-6">
        <MarkdownView content={content} />
      </CardContent>
    </Card>
  );
}
