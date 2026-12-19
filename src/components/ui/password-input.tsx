"use client";

import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Props = React.ComponentProps<typeof Input> & {
  wrapperClassName?: string;
};

export const PasswordInput = React.forwardRef<HTMLInputElement, Props>(function PasswordInput(
  { className, wrapperClassName, ...props },
  ref,
) {
  const [show, setShow] = React.useState(false);
  return (
    <div className={cn("relative", wrapperClassName)}>
      <Input ref={ref} {...props} type={show ? "text" : "password"} className={cn("pr-10", className)} />
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
        aria-label={show ? "Hide password" : "Show password"}
        tabIndex={-1}
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
});
