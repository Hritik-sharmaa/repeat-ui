import type { ComponentMeta } from "../../catalog";

export default {
  description:
    "A donor bag label with any type on it, that drips and gets scanned on hover",
  dateAdded: "2026-12-27",
  tier: "free",
  version: "1.0.0",
  props: [
    {
      name: "type",
      type: "string",
      default: '"B+"',
      description: "The big text. Longer words shrink to fit on one line.",
    },
    {
      name: "title",
      type: "string",
      default: '"Blood type"',
      description: "Text in the coloured band.",
    },
    {
      name: "note",
      type: "string",
      default: '"Handle with care"',
      description: "Small print beside the barcode.",
    },
    {
      name: "code",
      type: "string",
      default: '"RUI-2026"',
      description:
        "Text under the barcode. It also decides the bars, which are decorative.",
    },
    {
      name: "color",
      type: "string",
      default: '"#c8102e"',
      description: "Colour of the band, the drips and the scanner.",
    },
    {
      name: "width",
      type: "number",
      default: "270",
      description: "Width in pixels. Everything on the label scales with it.",
    },
    {
      name: "rotate",
      type: "number",
      default: "-4",
      description: "Resting angle in degrees.",
    },
    {
      name: "drip",
      type: "boolean",
      default: "true",
      description: "Let blood run off the bottom edge.",
    },
    {
      name: "className",
      type: "string",
      default: '""',
      description: "Extra classes for the root element.",
    },
  ],
  controls: [
    { prop: "type", type: "text", default: "B+" },
    { prop: "title", type: "text", default: "Blood type" },
    { prop: "note", type: "text", default: "Handle with care" },
    { prop: "code", type: "text", default: "RUI-2026" },
    { prop: "color", type: "color", default: "#c8102e" },
    {
      prop: "width",
      type: "number",
      default: 270,
      min: 160,
      max: 380,
      unit: "px",
    },
    {
      prop: "rotate",
      type: "number",
      default: -4,
      min: -20,
      max: 20,
      unit: "°",
    },
    { prop: "drip", type: "boolean", default: true },
  ],
} satisfies ComponentMeta;
