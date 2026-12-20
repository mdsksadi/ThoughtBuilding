"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { requestPasswordReset, resendVerificationEmail, resetPassword, verifyEmailToken } from "@/server/actions/auth";

export function RequestRecoveryForm({ mode }: { mode: "reset" | "verify" }) {
  const [email, setEmail] = useState("");
  const [pending, startTransition] = useTransition();
  const isReset = mode === "reset";
  return <form className="space-y-4" onSubmit={(event) => {
    event.preventDefault();
    startTransition(async () => {
      const result = isReset ? await requestPasswordReset(email) : await resendVerificationEmail(email);
      if (!result.ok) toast.error(result.error); else toast.success(result.message);
    });
  }}>
    <div className="space-y-2"><Label htmlFor="account-email">Email address</Label><Input id="account-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></div>
    <Button type="submit" className="w-full" disabled={pending}>{pending ? "Please wait..." : isReset ? "Send reset link" : "Send verification link"}</Button>
    <p className="text-xs leading-5 text-muted-foreground">If SMTP is configured, the link is emailed. Otherwise, development writes it to the application server console.</p>
  </form>;
}

export function VerifyEmailForm({ token }: { token: string }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  return <div className="space-y-4">
    <Button className="w-full" disabled={pending || !token} onClick={() => startTransition(async () => {
      const result = await verifyEmailToken(token);
      if (!result.ok) toast.error(result.error);
      else { setMessage(result.message || "Email verified."); toast.success(result.message); }
    })}>{pending ? "Verifying..." : "Verify email"}</Button>
    {message && <p className="text-sm text-emerald-700 dark:text-emerald-300">{message}</p>}
  </div>;
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pending, startTransition] = useTransition();
  const [done, setDone] = useState(false);
  return <form className="space-y-4" onSubmit={(event) => {
    event.preventDefault();
    if (password !== confirm) { toast.error("Passwords do not match."); return; }
    startTransition(async () => {
      const result = await resetPassword(token, password);
      if (!result.ok) toast.error(result.error); else { setDone(true); toast.success(result.message); }
    });
  }}>
    <div className="space-y-2"><Label htmlFor="new-password">New password</Label><PasswordInput id="new-password" minLength={8} maxLength={128} required value={password} onChange={(event) => setPassword(event.target.value)} /></div>
    <div className="space-y-2"><Label htmlFor="confirm-password">Confirm password</Label><PasswordInput id="confirm-password" minLength={8} maxLength={128} required value={confirm} onChange={(event) => setConfirm(event.target.value)} /></div>
    <Button className="w-full" type="submit" disabled={pending || done || !token}>{pending ? "Updating..." : done ? "Password updated" : "Update password"}</Button>
  </form>;
}
