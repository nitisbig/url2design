import type { ComponentPropsWithoutRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { cn } from "@/lib/utils";

/**
 * Shared markdown renderer styled to match the app's neutral theme.
 * Used by the Convert workspace and the Design Docs page so generated
 * `design.md` content looks consistent everywhere.
 */
export function MarkdownView({
  content,
  className,
}: {
  content: string;
  className?: string;
}) {
  return (
    <div className={cn("text-sm leading-relaxed text-foreground", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: (props) => (
            <h1
              className="mb-4 mt-2 text-2xl font-bold tracking-tight"
              {...props}
            />
          ),
          h2: (props) => (
            <h2
              className="mb-3 mt-8 border-b border-border pb-2 text-lg font-semibold tracking-tight"
              {...props}
            />
          ),
          h3: (props) => (
            <h3 className="mb-2 mt-6 text-base font-semibold" {...props} />
          ),
          p: (props) => (
            <p className="mb-4 text-muted-foreground" {...props} />
          ),
          a: (props) => (
            <a
              className="font-medium text-foreground underline underline-offset-4"
              {...props}
            />
          ),
          ul: (props) => (
            <ul
              className="mb-4 ml-5 list-disc space-y-1.5 text-muted-foreground"
              {...props}
            />
          ),
          ol: (props) => (
            <ol
              className="mb-4 ml-5 list-decimal space-y-1.5 text-muted-foreground"
              {...props}
            />
          ),
          li: (props) => <li className="pl-1" {...props} />,
          blockquote: (props) => (
            <blockquote
              className="mb-4 border-l-2 border-border pl-4 text-muted-foreground"
              {...props}
            />
          ),
          code: (props: ComponentPropsWithoutRef<"code">) => (
            <code
              className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[0.8125rem] text-foreground"
              {...props}
            />
          ),
          hr: () => <hr className="my-6 border-border" />,
          table: (props) => (
            <div className="mb-4 overflow-x-auto">
              <table
                className="w-full border-collapse text-left text-sm"
                {...props}
              />
            </div>
          ),
          th: (props) => (
            <th
              className="border border-border bg-secondary px-3 py-2 font-semibold"
              {...props}
            />
          ),
          td: (props) => (
            <td
              className="border border-border px-3 py-2 text-muted-foreground"
              {...props}
            />
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
