"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { dashboardService } from "../../../services/dashboardService";
import { clearAuthSession } from "../../../lib/apiConfig";
import { FaceToEmojiExperience } from "../../../components/playground/FaceToEmojiExperience";

export default function FaceToEmojiPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    let mounted = true;
    dashboardService
      .getCurrentUser()
      .then(() => {
        if (mounted) {
          setAuthorized(true);
        }
      })
      .catch(() => {
        clearAuthSession();
        router.replace("/");
      });
    return () => {
      mounted = false;
    };
  }, [router]);

  if (!authorized) {
    return (
      <div
        style={{
          minHeight: "100vh",
          width: "100vw",
          backgroundColor: "#080b10",
          display: "grid",
          placeItems: "center",
          color: "#34ebac",
          fontFamily: "var(--font-inter), sans-serif",
          fontSize: "0.9rem",
        }}
      >
        Verifying session...
      </div>
    );
  }

  return <FaceToEmojiExperience />;
}

