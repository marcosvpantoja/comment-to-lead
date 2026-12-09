"use client";

import QualifyChat from "@/components/QualifyChat";

export default function ChatPreview() {
  return <QualifyChat agent={{ name: "Ana", company: "Empresa Exemplo", photoUrl: null }} onComplete={() => {}} />;
}
