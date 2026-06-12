import Link from "next/link";
import { ImageIcon, FileImage, FileCode, FileText } from "lucide-react";

import { cn } from "@/lib/utils";

interface Feature {
  title: string;
  description: string;
  icon: typeof ImageIcon;
  href: string;
}

const FEATURES: Feature[] = [
  {
    title: "Export as PNG",
    description: "High-quality raster output for presentations and sharing.",
    icon: ImageIcon,
    href: "/convert",
  },
  {
    title: "Export as JPEG",
    description: "Compressed image export optimized for fast delivery.",
    icon: FileImage,
    href: "/convert",
  },
  {
    title: "Export to Figma",
    description: "Send layouts directly into your design workflow.",
    icon: FileCode,
    href: "/convert",
  },
  {
    title: "Generate design.md",
    description: "Create a structured markdown brief for AI-assisted coding.",
    icon: FileText,
    href: "/design-docs",
  },
];

export function FeatureCards() {
  return (
    <div className="mx-auto mt-12 grid w-full max-w-5xl grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {FEATURES.map(({ title, description, icon: Icon, href }) => (
        <Link
          key={title}
          href={href}
          className={cn(
            "group flex flex-col items-center rounded-2xl border border-border bg-secondary/40 p-6 text-center transition-all",
            "hover:-translate-y-0.5 hover:border-neutral-300 hover:bg-card hover:shadow-md"
          )}
        >
          <span className="flex size-12 items-center justify-center rounded-xl border border-border bg-card text-foreground shadow-sm transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
            <Icon className="size-5" />
          </span>
          <h3 className="mt-4 text-sm font-semibold text-foreground">
            {title}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        </Link>
      ))}
    </div>
  );
}
