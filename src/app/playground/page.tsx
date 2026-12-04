"use client";

import React from "react";
import { AppShell } from "../../components/layout/AppShell";
import { PlaygroundView } from "../../components/playground/PlaygroundView";

export default function PlaygroundPage() {
  return (
    <AppShell activeTab="AI Playground">
      <PlaygroundView />
    </AppShell>
  );
}

