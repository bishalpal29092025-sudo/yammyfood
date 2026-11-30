
import Navbar from "@/components/Navbar";
import AuthTest from "@/components/AuthTest";

export default function App() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <main
        id="home"
        className="min-h-[calc(100vh-76px)]"
      >
        <AuthTest />
      </main>
    </div>
  );
}
