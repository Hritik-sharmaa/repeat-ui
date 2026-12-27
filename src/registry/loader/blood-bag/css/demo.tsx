"use client";

import type { ComponentProps } from "react";
import BloodBag from "./preview";

// Without a value it loops. Push the bag, or grab it and let go, to see the blood slosh.
const BloodBagDemo = (props: ComponentProps<typeof BloodBag>) => (
  <BloodBag {...props} />
);

export default BloodBagDemo;
