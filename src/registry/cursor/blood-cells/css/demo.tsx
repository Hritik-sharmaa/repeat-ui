"use client";

import type { ComponentProps } from "react";
import BloodCells from "./preview";

// Lead the red cells around, and click to scatter them.
const BloodCellsDemo = (props: Partial<ComponentProps<typeof BloodCells>>) => (
  <div
    style={{
      width: "100%",
      maxWidth: 560,
      margin: "0 auto",
      borderRadius: 24,
      overflow: "hidden",
      boxShadow: "0 30px 60px -20px rgba(0,0,0,0.5)",
    }}
  >
    <BloodCells {...props}>
      <div
        style={{
          height: 380,
          padding: 28,
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          background: "radial-gradient(110% 90% at 50% 40%, #4a0d18, #16040a)",
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: "system-ui, sans-serif",
            fontSize: 14,
            fontWeight: 500,
            color: "#e8b4bc",
            pointerEvents: "none",
          }}
        >
          Lead the stream. Click to scatter it.
        </p>
      </div>
    </BloodCells>
  </div>
);

export default BloodCellsDemo;
