"use client";

import type { ComponentProps } from "react";
import BloodType from "./preview";

// One classic, one for developers. Hover to make them drip and scan the barcode.
const BloodTypeDemo = ({
  rotate = -4,
  ...props
}: ComponentProps<typeof BloodType>) => (
  <div
    style={{
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      justifyContent: "center",
      gap: "64px 36px",
      padding: "24px 24px 64px",
    }}
  >
    <BloodType {...props} rotate={rotate} />
    <BloodType
      {...props}
      type="SAFE"
      title="Memory type"
      note="No garbage collected"
      code="0xB100D"
      rotate={rotate + 9}
    />
  </div>
);

export default BloodTypeDemo;
