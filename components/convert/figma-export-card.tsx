"use client";

import { useState } from "react";
import { Figma, ArrowUpRight, Loader2, Check } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { ConversionResult } from "@/lib/types";

type State = "idle" | "sending" | "sent";

export function FigmaExportCard({ result }: { result: ConversionResult }) {
  const [state, setState] = useState<State>("idle");

  function handleExport() {
    setState("sending");
    // Mock the Figma round-trip.
    setTimeout(() => {
      setState("sent");
      toast.success("Sent to Figma", {
        description: `${result.title} layout added to your drafts.`,
      });
    }, 1400);
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex size-10 items-center justify-center rounded-xl border border-border bg-card">
          <Figma className="size-5" />
        </div>
        <CardTitle className="mt-2 text-base">Export to Figma</CardTitle>
        <CardDescription>
          Push the captured layout straight into your design workflow as
          editable frames.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button
          variant={state === "sent" ? "outline" : "default"}
          className="w-full"
          disabled={state === "sending"}
          onClick={handleExport}
        >
          {state === "sending" && <Loader2 className="animate-spin" />}
          {state === "sent" && <Check />}
          {state === "idle" && <ArrowUpRight />}
          {state === "idle" && "Send to Figma"}
          {state === "sending" && "Sending…"}
          {state === "sent" && "Sent to Figma"}
        </Button>
      </CardContent>
    </Card>
  );
}
