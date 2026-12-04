import React from "react";

export interface PlaygroundGame {
  id: string;
  title: string;
  description: string;
  category?: string;
  ctaLabel: string;
  href: string;
  illustration: React.ReactNode;
}

