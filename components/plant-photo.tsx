"use client";

import { Sprout } from "lucide-react";
import { useState } from "react";

type PlantPhotoProps = {
  src?: string | null;
  alt: string;
  className?: string;
};

export function PlantPhoto({ src, alt, className = "" }: PlantPhotoProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-[linear-gradient(135deg,#EBF4D3_0%,#D8E9B2_100%)] ${className}`}
      >
        <Sprout aria-hidden="true" className="h-10 w-10 text-[#7C9C3C]" />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- foto tanaman bisa berasal dari domain mana pun
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
