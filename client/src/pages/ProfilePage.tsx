
import { useState, type FormEvent } from "react";
import { useUser } from "@clerk/react";
import { api } from "@/lib/api";

interface UserProfile {
  clerk_user_id: string;
  email: string;
  first_name: string;
  last_name: string;
}

interface UpdateProfileResponse {
  success: boolean;
  message: string;
  user: UserProfile;
}

export default function ProfilePage() {
  const { user, isLoaded } = useUser();

  const [firstName, setFirstName] = useState(
    () => user?.firstName ?? "",
  );

  const [lastName, setLastName] = useState(
    () => user?.lastName ?? "",
  );

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await api.put<UpdateProfileResponse>(
        "/api/users/me",
        {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
        },
      );

      setMessage(response.data.message);

      // Refresh Clerk's local user data after a successful update.
      await user?.reload();
    } catch (err) {
      console.error("Profile update failed:", err);
      setError("Unable to update profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!isLoaded) {
    return <p className="p-6">Loading profile...</p>;
  }

  return (
    <main className="mx-auto max-w-xl space-y-6 p-6">
      <h1 className="text-2xl font-bold">My Profile</h1>

      <div className="flex items-center gap-4">
        {user?.imageUrl && (
          <img
            src={user.imageUrl}
            alt="Profile"
            className="h-16 w-16 rounded-full"
          />
        )}

        <div>
          <p className="font-semibold">{user?.fullName}</p>
          <p className="text-sm text-muted-foreground">
            {user?.primaryEmailAddress?.emailAddress}
          </p>
        </div>
      </div>

      <form onSubmit={handleUpdate} className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="firstName" className="text-sm font-medium">
            First Name
          </label>

          <input
            id="firstName"
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
            required
            maxLength={100}
            className="w-full rounded-lg border bg-background px-4 py-3"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="lastName" className="text-sm font-medium">
            Last Name
          </label>

          <input
            id="lastName"
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
            required
            maxLength={100}
            className="w-full rounded-lg border bg-background px-4 py-3"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-orange-500 px-5 py-3 font-medium text-white disabled:opacity-50"
        >
          {loading ? "Saving..." : "Save Changes"}
        </button>

        {message && (
          <p className="text-sm text-green-600">{message}</p>
        )}

        {error && (
          <p className="text-sm text-red-500">{error}</p>
        )}
      </form>
    </main>
  );
}
