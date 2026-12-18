"use client";

import React from "react";
import { Navbar } from "@/components/layout/navbar";
import { ReadmeAiChat } from "@/components/ai/readme-ai-chat";

export default function AiWorkspacePage() {
  return (
    <div className="h-screen flex flex-col text-[#171717] overflow-hidden">
      <Navbar />
      <main className="flex-1 min-h-0">
        <ReadmeAiChat />
      </main>
    </div>
  );
}
