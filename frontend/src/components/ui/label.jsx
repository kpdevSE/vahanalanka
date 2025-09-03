import * as React from "react";
import * as LabelPrimitive from "@radix-ui/react-label";

export const Label = React.forwardRef(function Label(
  { className = "", ...props },
  ref
) {
  return (
    <LabelPrimitive.Root
      ref={ref}
      className={`text-sm font-medium text-gray-700 peer-disabled:cursor-not-allowed peer-disabled:opacity-70 ${className}`}
      {...props}
    />
  );
});
