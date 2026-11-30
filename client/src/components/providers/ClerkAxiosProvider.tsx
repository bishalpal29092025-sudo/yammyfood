
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@clerk/react";

import { setAuthTokenGetter } from "@/lib/api";

interface ClerkAxiosProviderProps {
  children: ReactNode;
}

export default function ClerkAxiosProvider({
  children,
}: ClerkAxiosProviderProps) {
  const { getToken } = useAuth();

  useEffect(() => {
    setAuthTokenGetter(() => getToken());

    return () => {
      setAuthTokenGetter(null);
    };
  }, [getToken]);

  return <>{children}</>;
}
