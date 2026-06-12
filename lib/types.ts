export type ExportFormat = "png" | "jpeg" | "html";

export type ConversionStatus = "idle" | "converting" | "done" | "error";

export interface AssetVariant {
  format: ExportFormat;
  label: string;
  /** Human-readable file size, e.g. "1.4 MB". */
  size: string;
  /** Pixel dimensions for raster outputs, e.g. "1440 × 2310". */
  dimensions?: string;
  /** URL of the streaming endpoint that serves the captured bytes. */
  href?: string;
}

export interface ConversionResult {
  /** Normalized URL that was converted. */
  url: string;
  /** Page title scraped from the target. */
  title: string;
  /** Short description / meta summary. */
  description: string;
  /** Dominant colors detected on the page (hex). */
  palette: string[];
  /** Available downloadable asset variants. */
  assets: AssetVariant[];
  /** Generated design.md markdown brief. */
  designMd: string;
  /** ISO timestamp of when the conversion completed. */
  createdAt: string;
  /** Identifier of the stored capture; assets are streamed under this id. */
  captureId: string;
}

export interface ExportRecord {
  id: string;
  url: string;
  title: string;
  format: ExportFormat | "figma" | "design.md";
  size: string;
  status: "completed" | "processing" | "failed";
  createdAt: string;
}
