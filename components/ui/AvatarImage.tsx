import Image from "next/image";
import type { CSSProperties } from "react";

interface AvatarImageProps {
  alt: string;
  src: string;
  className?: string;
  sizes?: string;
  style?: CSSProperties;
}

function isOptimizableImageSrc(src: string): boolean {
  if (src.startsWith("/")) return true;
  try {
    const url = new URL(src);
    return url.hostname.endsWith(".googleusercontent.com");
  } catch {
    return false;
  }
}

export function AvatarImage({
  alt,
  src,
  className = "object-cover",
  sizes = "36px",
  style,
}: AvatarImageProps) {
  if (isOptimizableImageSrc(src)) {
    return (
      <Image
        alt={alt}
        className={className}
        fill
        sizes={sizes}
        src={src}
        style={style}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} className={`h-full w-full ${className}`} src={src} style={style} />
  );
}
