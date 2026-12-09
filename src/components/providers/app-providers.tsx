"use client";

import {
  createContext,
  useContext,
  useMemo,
  type ReactNode,
} from "react";
import { ClerkProvider, useAuth } from "@clerk/nextjs";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { ConvexProviderWithClerk } from "convex/react-clerk";

interface BackendStatusContextValue {
  isConvexConfigured: boolean;
  isClerkConfigured: boolean;
}

const BackendStatusContext = createContext<BackendStatusContextValue>({
  isConvexConfigured: false,
  isClerkConfigured: false,
});

export function useBackendStatus() {
  return useContext(BackendStatusContext);
}

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL?.trim() ?? "";
const clerkPublishableKey =
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim() ?? "";

/**
 * Wraps the application in Clerk + Convex providers when environment variables
 * are configured, while allowing local/static preview when env vars are blank.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  const isConvexConfigured = Boolean(convexUrl);
  const isClerkConfigured = Boolean(clerkPublishableKey);

  const convexClient = useMemo(() => {
    if (!isConvexConfigured) return null;
    return new ConvexReactClient(convexUrl);
  }, [isConvexConfigured]);

  const statusValue = useMemo(
    () => ({ isConvexConfigured, isClerkConfigured }),
    [isConvexConfigured, isClerkConfigured]
  );

  if (isClerkConfigured && isConvexConfigured && convexClient) {
    return (
      <BackendStatusContext.Provider value={statusValue}>
        <ClerkProvider publishableKey={clerkPublishableKey}>
          <ConvexProviderWithClerk client={convexClient} useAuth={useAuth}>
            {children}
          </ConvexProviderWithClerk>
        </ClerkProvider>
      </BackendStatusContext.Provider>
    );
  }

  if (isConvexConfigured && convexClient) {
    return (
      <BackendStatusContext.Provider value={statusValue}>
        <ConvexProvider client={convexClient}>{children}</ConvexProvider>
      </BackendStatusContext.Provider>
    );
  }

  if (isClerkConfigured) {
    return (
      <BackendStatusContext.Provider value={statusValue}>
        <ClerkProvider publishableKey={clerkPublishableKey}>
          {children}
        </ClerkProvider>
      </BackendStatusContext.Provider>
    );
  }

  return (
    <BackendStatusContext.Provider value={statusValue}>
      {children}
    </BackendStatusContext.Provider>
  );
}
