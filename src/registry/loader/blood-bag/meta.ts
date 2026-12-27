import type { ComponentMeta } from "../../catalog";

export default {
  description:
    "A blood bag that drips into a heart as work gets done, and sloshes when pushed",
  dateAdded: "2026-12-27",
  tier: "free",
  version: "1.0.0",
  props: [
    {
      name: "value",
      type: "number",
      default: "-",
      description:
        "Progress from 0 to 100. Leave it out when progress is unknown, and the bag drains and refills on a loop.",
    },
    {
      name: "label",
      type: "string",
      default: '"Loading"',
      description:
        "Small text on the bag's label, also read by screen readers.",
    },
    {
      name: "bloodType",
      type: "string",
      default: '"O+"',
      description: "Big text on the bag's label.",
    },
    {
      name: "color",
      type: "string",
      default: '"#c8102e"',
      description: "Colour of the blood.",
    },
    {
      name: "size",
      type: "number",
      default: "340",
      description: "Height in pixels. The width follows.",
    },
    {
      name: "duration",
      type: "number",
      default: "9",
      description: "Seconds the bag takes to drain when there is no value.",
    },
    {
      name: "onComplete",
      type: "() => void",
      default: "-",
      description: "Called when the bag has emptied after value reaches 100.",
    },
    {
      name: "className",
      type: "string",
      default: '""',
      description: "Extra classes for the root element.",
    },
  ],
  controls: [
    { prop: "label", type: "text", default: "Loading" },
    { prop: "bloodType", label: "Type", type: "text", default: "O+" },
    { prop: "color", label: "Blood", type: "color", default: "#c8102e" },
    {
      prop: "size",
      type: "number",
      default: 340,
      min: 160,
      max: 440,
      unit: "px",
    },
    {
      prop: "duration",
      type: "number",
      default: 9,
      min: 2,
      max: 20,
      unit: "s",
    },
  ],
} satisfies ComponentMeta;
