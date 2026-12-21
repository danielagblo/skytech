import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initials } from "@/lib/utils";
import { useEffect, useState } from "react";

function photoSrc(id: string | undefined, src: string | undefined) {
  if (!src) return undefined;
  if (id && (src.startsWith("/uploads/") || src.startsWith("data:"))) {
    return `/api/v1/users/${id}/photo`;
  }
  return src;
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
  useEffect(() => setCurrentSrc(photoSrc(id, src)), [id, src]);
  useEffect(() => {
    if (!currentSrc) {
      const key = id ? `profilePhoto:${id}` : `profilePhoto:${name}`;
      const cached = typeof window !== "undefined" ? localStorage.getItem(key) : null;
      if (cached) setCurrentSrc(cached);
    }
  }, [id, name, currentSrc]);
  return (
    <Avatar className={className}>
      <AvatarImage
        src={currentSrc}
        onError={() => {
          const apiPhoto = id ? `/api/v1/users/${id}/photo` : undefined;
          if (apiPhoto && currentSrc !== apiPhoto) {
            setCurrentSrc(apiPhoto);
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
