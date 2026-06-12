import { Home, Wand2, Download, FileText, Settings } from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: typeof Home;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/", icon: Home },
  { label: "Convert", href: "/convert", icon: Wand2 },
  { label: "Export", href: "/export", icon: Download },
  { label: "Design Docs", href: "/design-docs", icon: FileText },
  { label: "Settings", href: "/settings", icon: Settings },
];
