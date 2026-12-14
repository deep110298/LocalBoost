"use client";

import { Printer } from "lucide-react";

export default function PrintButton() {
  return (
    <button onClick={() => window.print()} className="btn-primary gap-2 shrink-0">
      <Printer size={18} /> Print
    </button>
  );
}
