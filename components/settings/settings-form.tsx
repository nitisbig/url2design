"use client";

import { useEffect, useState } from "react";
import { Save, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { loadSettings, saveSettings } from "@/lib/settings";
import type { ExportFormat } from "@/lib/types";

export function SettingsForm() {
  const [defaultFormat, setDefaultFormat] = useState<ExportFormat>("png");
  const [scale, setScale] = useState("2");
  const [fullPage, setFullPage] = useState(true);
  const [figmaToken, setFigmaToken] = useState("");

  // Hydrate from localStorage on mount.
  useEffect(() => {
    const s = loadSettings();
    setDefaultFormat(s.defaultFormat);
    setScale(String(s.scale));
    setFullPage(s.fullPage);
    setFigmaToken(s.figmaToken);
  }, []);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const numericScale = Number(scale);
    saveSettings({
      defaultFormat,
      scale: numericScale === 1 || numericScale === 3 ? numericScale : 2,
      fullPage,
      figmaToken,
    });
    toast.success("Settings saved", {
      description: "Applied to your next conversion.",
    });
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Export defaults</CardTitle>
          <CardDescription>
            Applied automatically to every new conversion.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-2 sm:max-w-xs">
            <Label htmlFor="format">Default format</Label>
            <Select
              value={defaultFormat}
              onValueChange={(v) => setDefaultFormat(v as ExportFormat)}
            >
              <SelectTrigger id="format">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="png">PNG</SelectItem>
                <SelectItem value="html">HTML</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2 sm:max-w-xs">
            <Label htmlFor="scale">Image scale</Label>
            <Select value={scale} onValueChange={setScale}>
              <SelectTrigger id="scale">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1× (standard)</SelectItem>
                <SelectItem value="2">2× (retina)</SelectItem>
                <SelectItem value="3">3× (high-res)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="fullpage">Capture full page</Label>
              <p className="text-sm text-muted-foreground">
                Scroll and stitch the entire page, not just the viewport.
              </p>
            </div>
            <Switch
              id="fullpage"
              checked={fullPage}
              onCheckedChange={setFullPage}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Integrations</CardTitle>
          <CardDescription>
            Connect external tools for direct export.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-2">
            <Label htmlFor="figma-token">Figma access token</Label>
            <Input
              id="figma-token"
              type="password"
              placeholder="figd_••••••••••••••••"
              value={figmaToken}
              onChange={(e) => setFigmaToken(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Stored locally only. Required to push layouts into your Figma
              drafts.
            </p>
          </div>

          <Separator />

          <div className="flex items-center justify-between opacity-70">
            <div className="space-y-0.5">
              <Label className="flex items-center gap-2">
                Dark mode
                <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[0.6875rem] font-medium text-muted-foreground">
                  <Sparkles className="size-3" /> Coming soon
                </span>
              </Label>
              <p className="text-sm text-muted-foreground">
                A dark theme is on the way.
              </p>
            </div>
            <Switch disabled aria-label="Dark mode (coming soon)" />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit">
          <Save />
          Save changes
        </Button>
      </div>
    </form>
  );
}
