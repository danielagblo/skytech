"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import DiscountClaimPopup, {
  type DiscountClaimPayload,
} from "@/components/skytech/ui/DiscountClaimPopup";

interface DiscountClaimCtx {
  openDiscountClaim: (payload?: DiscountClaimPayload) => void;
  closeDiscountClaim: () => void;
}

const Ctx = createContext<DiscountClaimCtx>({
  openDiscountClaim: () => {},
  closeDiscountClaim: () => {},
});

export function useDiscountClaim() {
  return useContext(Ctx);
}

export function DiscountClaimProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [payload, setPayload] = useState<DiscountClaimPayload | null>(null);

  const openDiscountClaim = useCallback((next?: DiscountClaimPayload) => {
    setPayload(next || null);
    setIsOpen(true);
  }, []);

  const closeDiscountClaim = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <Ctx.Provider value={{ openDiscountClaim, closeDiscountClaim }}>
      {children}
      <DiscountClaimPopup isOpen={isOpen} onClose={closeDiscountClaim} payload={payload} />
    </Ctx.Provider>
  );
}
