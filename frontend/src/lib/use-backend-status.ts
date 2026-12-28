"use client";

import { useCallback, useEffect, useState } from "react";

import { checkBackendHealth } from "@/lib/api";
import type { HealthResponse } from "@/lib/types";

export type BackendStatus =
  | { kind: "checking" }
  | { kind: "online"; health: HealthResponse }
  | { kind: "offline"; message: string };

export function useBackendStatus() {
  const [status, setStatus] = useState<BackendStatus>({ kind: "checking" });

  const refresh = useCallback(async () => {
    setStatus({ kind: "checking" });

    try {
      const health = await checkBackendHealth();
      setStatus({ kind: "online", health });
    } catch (error) {
      setStatus({
        kind: "offline",
        message:
          error instanceof Error ? error.message : "Backend health check failed.",
      });
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { status, refresh };
}
