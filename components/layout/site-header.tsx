import Link from "next/link";
import { Zap } from "lucide-react";

import { Button } from "@/components/ui/button";
import { MainNav } from "@/components/layout/main-nav";

export function SiteHeader() {
  return (
    <header className="w-full">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 pt-6">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Zap className="size-5" fill="currentColor" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-base font-semibold tracking-tight">
              URL to Design
            </span>
            <span className="text-xs text-muted-foreground">
              Convert websites into design assets
            </span>
          </span>
        </Link>

        <Button variant="outline" size="sm" className="rounded-full px-5">
          Sign In
        </Button>
      </div>

      <div className="mx-auto mt-5 max-w-6xl border-b border-border px-6">
        <MainNav />
      </div>
    </header>
  );
}
