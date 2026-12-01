"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/lib/auth/useAuth";

/**
 * Strona logowania — punkt wejścia do aplikacji.
 * Po zalogowaniu: admin → /dashboard, user → /report.
 * Formularz walidowany po stronie klienta (mock auth, bez API).
 */
export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();
  const router = useRouter();

  const fillAdminCredentials = () => {
    setEmail("admin@miasto.pl");
    setPassword("admin");
    setError(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsLoading(true);

    // Symulacja opóźnienia sieciowego — bardziej realistyczne UX
    setTimeout(() => {
      const success = login(email.trim(), password);

      if (!success) {
        setError(
          "Nieprawidłowy email lub hasło. Sprawdź dane i spróbuj ponownie.",
        );
        setIsLoading(false);
        return;
      }

      // Login ustawił user w kontekście — sprawdzamy rolę przez isAdmin
      // ale isAdmin jeszcze nie jest zaktualizowany w tym render-cyklu,
      // więc czytamy email bezpośrednio żeby zdecydować o przekierowaniu
      const redirectTo =
        email.trim() === "admin@miasto.pl" ? "/dashboard" : "/report";
      router.push(redirectTo);
    }, 300);
  };

  return (
    <div className="min-h-screen bg-city-bg flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo i nagłówek */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-city-accent rounded-lg flex items-center justify-center">
              <span className="text-white text-lg">🛡</span>
            </div>
            <span className="text-white font-bold text-xl tracking-wide">
              STRAŻNIK ESTETYKI MIASTA
            </span>
          </div>
          <p className="text-secondary text-sm">
            System zarządzania incydentami miejskimi
          </p>
        </div>

        {/* Karta formularza */}
        <div className="bg-city-card border border-city-border rounded-2xl p-8">
          <h1 className="text-white text-xl font-semibold mb-6">Zaloguj się</h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm text-secondary mb-1.5"
              >
                Adres email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="twoj@email.pl"
                required
                autoComplete="email"
                className="
                  w-full px-4 py-3 rounded-xl
                  bg-city-elevated border border-[rgba(255,255,255,0.12)]
                  text-white placeholder:text-muted
                  focus:outline-none focus:border-city-accent
                  transition-colors duration-200
                "
              />
            </div>

            {/* Hasło */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm text-secondary mb-1.5"
              >
                Hasło
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                autoComplete="current-password"
                className="
                  w-full px-4 py-3 rounded-xl
                  bg-city-elevated border border-[rgba(255,255,255,0.12)]
                  text-white placeholder:text-muted
                  focus:outline-none focus:border-city-accent
                  transition-colors duration-200
                "
              />
            </div>

            {/* Błąd logowania */}
            {error && (
              <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                {error}
              </div>
            )}

            {/* Przycisk submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="
                w-full py-3 px-4 rounded-xl
                bg-city-orange hover:bg-orange-500
                text-white font-semibold
                transition-colors duration-200
                disabled:opacity-60 disabled:cursor-not-allowed
                mt-2
              "
            >
              {isLoading ? "Logowanie..." : "Zaloguj się"}
            </button>
          </form>

          {/* Hint z danymi demo */}
          <div className="mt-6 pt-6 border-t border-city-border">
            <p className="text-muted text-xs text-center mb-2">Konta demo:</p>
            <div className="space-y-1 text-xs text-center">
              <button
                type="button"
                onClick={fillAdminCredentials}
                className="w-full rounded-xl border border-city-orange/30 bg-city-orange/10 px-4 py-3 text-left transition-colors hover:border-city-orange/60 hover:bg-city-orange/15"
              >
                <span className="block text-city-orange font-medium">Admin</span>
                <span className="block text-secondary mt-1">
                  admin@miasto.pl / admin
                </span>
                <span className="block mt-2 text-[11px] uppercase tracking-[0.18em] text-city-orange/80">
                  Kliknij, aby uzupelnic formularz
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
