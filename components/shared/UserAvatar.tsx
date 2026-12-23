"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initials } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";

function photoSrc(id: string | undefined, src: string | undefined) {
  if (src && /^https?:\/\//i.test(src) && !src.includes("/uploads/") && !src.includes("/api/v1/users/")) {
    return src;
  }
  if (id) {
    const query = src && src.includes("?") ? src.slice(src.indexOf("?")) : "";
    return `/api/v1/users/${id}/photo${query}`;
  }
  return src || undefined;
}

export const UserAvatar = ({
  id,
  name,
  src,
  className,
}: {
  id?: string;
  name: string;
  src?: string;
  className?: string;
}) => {
  const [currentSrc, setCurrentSrc] = useState<string | undefined>(photoSrc(id, src));
  const retried = useRef(false);

  useEffect(() => {
    retried.current = false;
    setCurrentSrc(photoSrc(id, src));
  }, [id, src]);

  return (
    <Avatar className={className}>
      <AvatarImage
        src={currentSrc}
        onError={() => {
          if (id && !retried.current) {
            retried.current = true;
            window.setTimeout(() => {
              setCurrentSrc(`/api/v1/users/${id}/photo?retry=${Date.now()}`);
            }, 700);
            return;
          }
          const key = id ? `profilePhoto:${id}` : `profilePhoto:${name}`;
          const cached = typeof window !== "undefined" ? localStorage.getItem(key) : null;
          if (cached && cached !== currentSrc) {
            setCurrentSrc(cached);
          } else {
            setCurrentSrc(undefined);
          }
        }}
      />
      <AvatarFallback>{initials(name)}</AvatarFallback>
    </Avatar>
  );
};
