"use client";

import { useEffect, useState } from "react";

/** Aviso temporário: some sozinho e limpa o parâmetro da URL para não voltar ao recarregar. */
export default function FlashNotice({ children, className, param }: { children: React.ReactNode; className: string; param: string }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.has(param)) {
      url.searchParams.delete(param);
      window.history.replaceState(null, "", url.pathname + url.search);
    }
    const t = setTimeout(() => setVisible(false), 5000);
    return () => clearTimeout(t);
  }, [param]);
  if (!visible) return null;
  return <p role="status" className={className}>{children}</p>;
}
