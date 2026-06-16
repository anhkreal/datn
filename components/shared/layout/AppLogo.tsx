import Image from "next/image";
import Link from "next/link";
import { APP_LOGO, APP_NAME } from "@/lib/brand";

interface AppLogoProps {
  href?: string;
  showText?: boolean;
  size?: "sm" | "md";
  textClassName?: string;
}

export function AppLogo({
  href = "/",
  showText = true,
  size = "md",
  textClassName = "text-primary",
}: AppLogoProps) {
  const imageWidth = size === "sm" ? 100 : 130;
  const imageHeight = size === "sm" ? 28 : 36;

  const content = (
    <div className="flex items-center gap-sm">
      <Image
        alt={APP_NAME}
        className="object-contain"
        height={imageHeight}
        src={APP_LOGO}
        width={imageWidth}
      />
      {showText && (
        <span
          className={`font-headline-sm text-headline-sm font-bold tracking-tight hidden sm:inline ${textClassName}`}
        >
          {APP_NAME}
        </span>
      )}
    </div>
  );

  if (href) {
    return (
      <Link className="flex items-center shrink-0" href={href}>
        {content}
      </Link>
    );
  }

  return <div className="flex items-center shrink-0">{content}</div>;
}
