"use client";

import { AvatarImage } from "@/components/ui/AvatarImage";

interface UserMenuProps {
  name: string;
  roleLabel: string;
  avatar: string;
}

export function UserMenu({ name, roleLabel, avatar }: UserMenuProps) {
  return (
    <div className="flex items-center gap-sm pl-sm border-l border-outline-variant">
      <div className="text-right hidden sm:block">
        <p className="text-sm font-semibold text-on-surface leading-tight">
          {name}
        </p>
        <p className="text-[11px] text-on-surface-variant uppercase tracking-wide font-medium">
          {roleLabel}
        </p>
      </div>
      <div className="relative h-9 w-9 rounded-full overflow-hidden border-2 border-primary/20 shrink-0">
        <AvatarImage alt={name} src={avatar} />
      </div>
    </div>
  );
}
