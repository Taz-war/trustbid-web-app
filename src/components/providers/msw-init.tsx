"use client";

import { useEffect } from "react";

let mswStartPromise: Promise<void> | null = null;

export function MswInit({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    let active = true;
    if (!mswStartPromise) {
      mswStartPromise = import("@/lib/api/mocks/browser").then(async ({ worker }) => {
        await worker.start({ quiet: true });
      });
    }
    mswStartPromise.then(() => {
      if (active) onReady();
    });
    return () => {
      active = false;
    };
  }, [onReady]);

  return null;
}
