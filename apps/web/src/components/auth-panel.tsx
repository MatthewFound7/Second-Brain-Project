"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type AuthPanelProps = {
  onLogin: (payload: { email: string; password: string }) => Promise<void>;
  onRegister: (payload: { email: string; password: string }) => Promise<void>;
  isLoading: boolean;
};

export function AuthPanel({
  onLogin,
  onRegister,
  isLoading,
}: AuthPanelProps): React.ReactElement {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [mode, setMode] = useState<"login" | "register">("login");

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();

    if (mode === "login") {
      await onLogin({ email, password });
      return;
    }

    await onRegister({ email, password });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,_#f4f4f5,_#e4e4e7)] px-6">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-zinc-500">
            Second Brain
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-zinc-950">
            Notion Portfolio
          </h1>
          <p className="mt-3 text-sm leading-6 text-zinc-600">
            A private workspace for notes, projects, and public portfolio pages.
          </p>
        </div>

        <Card className="p-6">
          <h2 className="text-xl font-semibold text-zinc-950">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h2>
          <p className="mt-2 text-sm text-zinc-500">
            {mode === "login"
              ? "Sign in to continue editing your workspace."
              : "Register to start building your workspace."}
          </p>

          <form onSubmit={(event) => void handleSubmit(event)} className="mt-6 space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                placeholder="At least 8 characters"
              />
            </div>

            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading
                ? "Please wait..."
                : mode === "login"
                  ? "Sign in"
                  : "Create account"}
            </Button>
          </form>

          <button
            type="button"
            onClick={() =>
              setMode((currentMode) =>
                currentMode === "login" ? "register" : "login",
              )
            }
            className="mt-5 w-full text-center text-sm text-zinc-600 underline underline-offset-4 hover:text-zinc-950"
          >
            {mode === "login"
              ? "Need an account? Register"
              : "Already have an account? Sign in"}
          </button>
        </Card>
      </div>
    </div>
  );
}