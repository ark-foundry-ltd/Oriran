import { Loader2Icon } from "lucide-react";

function Spinner({ className = "", ...props }: Readonly<React.ComponentProps<"svg">>) {
  return (
    <Loader2Icon
      role="status"
      aria-label="Loading"
      className={`size-4 animate-spin ${className}`.trim()}
      {...props}
    />
  );
}

export { Spinner };