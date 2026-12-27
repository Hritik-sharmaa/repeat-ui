import type { ComponentMeta } from "../../catalog";

export default {
  description:
    "Soft red blood cells that stream after the pointer, bump and squash",
  dateAdded: "2026-12-27",
  tier: "free",
  version: "1.0.0",
  props: [
    {
      name: "children",
      type: "ReactNode",
      default: "-",
      description: "The area the cells swim over.",
    },
    {
      name: "color",
      type: "string",
      default: '"#d11a2f"',
      description: "Colour of the red cells.",
    },
    {
      name: "leaderColor",
      type: "string",
      default: '"#f5f3ff"',
      description: "Colour of the white cell on the pointer.",
    },
    {
      name: "count",
      type: "number",
      default: "28",
      description: "How many red cells follow.",
    },
    {
      name: "size",
      type: "number",
      default: "17",
      description: "Average radius of a cell, in pixels.",
    },
    {
      name: "trail",
      type: "number",
      default: "0.9",
      description: "How far the last cell lags behind the pointer, in seconds.",
    },
    {
      name: "wander",
      type: "boolean",
      default: "true",
      description:
        "Let the stream swim around by itself when no pointer is over the area.",
    },
    {
      name: "className",
      type: "string",
      default: '""',
      description: "Extra classes for the root element.",
    },
  ],
  controls: [
    { prop: "color", label: "Red cells", type: "color", default: "#d11a2f" },
    {
      prop: "leaderColor",
      label: "White cell",
      type: "color",
      default: "#f5f3ff",
    },
    { prop: "count", type: "number", default: 28, min: 6, max: 60 },
    { prop: "size", type: "number", default: 17, min: 8, max: 30, unit: "px" },
    {
      prop: "trail",
      type: "number",
      default: 0.9,
      min: 0.2,
      max: 2,
      step: 0.1,
      unit: "s",
    },
    { prop: "wander", type: "boolean", default: true },
  ],
} satisfies ComponentMeta;
