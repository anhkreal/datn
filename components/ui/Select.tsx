import type { SelectHTMLAttributes } from "react";

export type SelectVariant =
  | "default"
  | "filter"
  | "filterWide"
  | "filterCompact"
  | "toolbar"
  | "table";

const variantClasses: Record<SelectVariant, string> = {
  default:
    "box-border w-full px-md py-sm border border-outline-variant rounded-lg bg-surface-container-lowest text-body-sm focus:ring-1 focus:ring-primary outline-none",
  filter:
    "box-border min-w-[12rem] w-full sm:w-auto shrink-0 px-md py-sm border border-outline-variant rounded-lg bg-surface-bright text-body-sm focus:ring-1 focus:ring-primary outline-none",
  filterWide:
    "box-border min-w-[14rem] w-full sm:w-auto shrink-0 px-md py-sm border border-outline-variant rounded-lg bg-surface-bright text-body-sm focus:ring-1 focus:ring-primary outline-none",
  filterCompact:
    "box-border min-w-[10rem] w-full sm:w-auto shrink-0 px-md py-sm border border-outline-variant rounded-lg bg-surface-bright text-body-sm focus:ring-1 focus:ring-primary outline-none",
  toolbar:
    "box-border min-w-[12rem] shrink-0 px-md py-sm rounded-lg border-none bg-surface-container-low font-body-md text-body-md focus:ring-2 focus:ring-primary/20 outline-none",
  table:
    "box-border min-w-[7rem] px-sm py-1 rounded-lg border border-outline-variant bg-surface-container-lowest text-[12px] focus:border-primary focus:ring-primary outline-none",
};

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  variant?: SelectVariant;
};

export function Select({ variant = "default", className = "", ...props }: SelectProps) {
  return (
    <select
      className={`${variantClasses[variant]} ${className}`.trim()}
      {...props}
    />
  );
}

export function selectClass(variant: SelectVariant = "default"): string {
  return variantClasses[variant];
}
