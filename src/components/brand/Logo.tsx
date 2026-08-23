import logo from "@/assets/iqra-logo.png";
import { cn } from "@/lib/utils";

export function Logo({ className, size = 40 }: { className?: string; size?: number }) {
  return (
    <img
      src={logo}
      alt="IQRA Public Mission emblem"
      width={size}
      height={size}
      loading="lazy"
      className={cn("shrink-0 object-contain", className)}
      style={{ width: size, height: size }}
    />
  );
}

export function BrandLockup({
  orgName = "IQRA Public Mission",
  tagline = "Education Management System",
  size = 40,
  className,
  invert = false,
}: {
  orgName?: string;
  tagline?: string;
  size?: number;
  className?: string;
  invert?: boolean;
}) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <Logo size={size} />
      <div className="min-w-0 leading-tight">
        <p
          className={cn(
            "truncate font-display text-[0.95rem] font-semibold tracking-tight",
            invert ? "text-sidebar-foreground" : "text-foreground",
          )}
        >
          {orgName}
        </p>
        <p
          className={cn(
            "truncate text-[0.7rem]",
            invert ? "text-sidebar-foreground/60" : "text-muted-foreground",
          )}
        >
          {tagline}
        </p>
      </div>
    </div>
  );
}
