"use client";

import { useEffect, useState } from "react";

import { getHealth } from "../lib/api";

type HealthState =
  | { status: "checking" }
  | { status: "connected"; backendStatus: string }
  | { status: "disconnected"; message: string };

export function BackendHealth() {
  const [health, setHealth] = useState<HealthState>({ status: "checking" });

  useEffect(() => {
    let isMounted = true;

    async function checkBackend() {
      try {
        const response = await getHealth();

        if (isMounted) {
          setHealth({
            status: "connected",
            backendStatus: response.status,
          });
        }
      } catch (error) {
        if (isMounted) {
          setHealth({
            status: "disconnected",
            message:
              error instanceof Error
                ? error.message
                : "Unable to reach the backend health endpoint.",
          });
        }
      }
    }

    checkBackend();

    return () => {
      isMounted = false;
    };
  }, []);

  if (health.status === "checking") {
    return (
      <section>
        <h2>Backend Connection</h2>
        <p>Checking backend health...</p>
      </section>
    );
  }

  if (health.status === "connected") {
    return (
      <section>
        <h2>Backend Connection</h2>
        <p>Connected. Backend health returned: {health.backendStatus}</p>
      </section>
    );
  }

  return (
    <section>
      <h2>Backend Connection</h2>
      <p>Disconnected. {health.message}</p>
    </section>
  );
}
