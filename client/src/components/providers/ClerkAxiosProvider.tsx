
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@clerk/react";

import { api, setAuthTokenGetter } from "@/lib/api";

interface ClerkAxiosProviderProps {
  children: ReactNode;
}

export default function ClerkAxiosProvider({
  children,
}: ClerkAxiosProviderProps) {
  const { getToken, isLoaded, isSignedIn } = useAuth();

  useEffect(() => {
    setAuthTokenGetter(() => getToken());

    if (isLoaded && isSignedIn) {
      api
        .get("/api/users/me")
        .then((response) => {
          console.log("User synchronized successfully:", response.data);
        })
        .catch((error) => {
          console.error("User synchronization failed:", error);
        });
    }

    return () => {
      setAuthTokenGetter(null);
    };
  }, [getToken, isLoaded, isSignedIn]);

  return <>{children}</>;
}
