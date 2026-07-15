"use client";

import { useEffect } from "react";
import { isAdminEmail, hasValidProof } from "@/lib/tfa";

// Guard client (para layouts server): redireciona o admin ao /2fa se não houver prova válida.
export function TfaGuard({ email }: { email?: string | null }) {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (isAdminEmail(email) && !hasValidProof() && !window.location.pathname.startsWith("/2fa")) {
      window.location.href = `/2fa?email=${encodeURIComponent(email || "")}&redirect=${encodeURIComponent(window.location.pathname)}`;
    }
  }, [email]);
  return null;
}
