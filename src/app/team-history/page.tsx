"use client";

import TeamHistoryPage from "@/components/team-history-content";
import { Suspense } from "react";

export default function TeamHistoryContent() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <TeamHistoryPage />
    </Suspense>
  );
}
