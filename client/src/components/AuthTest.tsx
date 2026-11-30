import { useState } from "react";
import { api } from "@/lib/api";

interface AuthResponse {
  success: boolean;
  message: string;
  userId: string;
}

export default function AuthTest() {
  const [result, setResult] = useState<AuthResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const testAuthentication = async () => {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await api.get<AuthResponse>("/api/auth/me");
      setResult(response.data);
    } catch (err) {
      setError("Authentication request failed. Check the browser console.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg space-y-4 p-6">
      <h2 className="text-xl font-semibold">Backend Authentication Test</h2>

      <button
        onClick={testAuthentication}
        disabled={loading}
        className="rounded-lg bg-orange-500 px-5 py-3 text-white disabled:opacity-50"
      >
        {loading ? "Testing..." : "Test Authentication"}
      </button>

      {result && (
        <pre className="overflow-auto rounded-lg bg-muted p-4 text-sm">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}

      {error && <p className="text-red-500">{error}</p>}
    </div>
  );
}