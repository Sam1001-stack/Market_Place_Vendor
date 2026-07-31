"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

const OTP_LENGTH = 6;
const DEMO_OTP = "123456";

export default function OtpPage() {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [email, setEmail] = useState("vendor@nordiccraft.com");
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("vendor-pending-registration");
      if (raw) {
        const parsed = JSON.parse(raw) as { email?: string };
        if (parsed.email) setEmail(parsed.email);
      }
    } catch {
      /* ignore */
    }
    inputsRef.current[0]?.focus();
  }, []);

  const focusIndex = useCallback((index: number) => {
    const el = inputsRef.current[index];
    if (el) {
      el.focus();
      el.select();
    }
  }, []);

  const updateDigit = (index: number, value: string) => {
    const char = value.replace(/\D/g, "").slice(-1);
    setDigits((prev) => {
      const next = [...prev];
      next[index] = char;
      return next;
    });
    setError(null);
    if (char && index < OTP_LENGTH - 1) {
      focusIndex(index + 1);
    }
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      e.preventDefault();
      updateDigit(index - 1, "");
      focusIndex(index - 1);
    }
    if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      focusIndex(index - 1);
    }
    if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      e.preventDefault();
      focusIndex(index + 1);
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH);
    if (!pasted) return;
    const next = Array(OTP_LENGTH).fill("");
    pasted.split("").forEach((char, i) => {
      next[i] = char;
    });
    setDigits(next);
    setError(null);
    focusIndex(Math.min(pasted.length, OTP_LENGTH - 1));
  };

  const handleVerify = async () => {
    const code = digits.join("");
    if (code.length !== OTP_LENGTH) {
      setError("Enter the 6-digit verification code");
      return;
    }
    if (code !== DEMO_OTP) {
      setError("Invalid code. Demo tip: use 123456");
      return;
    }

    setIsSubmitting(true);
    try {
      await login(email, "verified");
      sessionStorage.removeItem("vendor-pending-registration");
      toast.success("Email verified", {
        description: "Your vendor account is ready.",
      });
      router.push("/");
    } catch {
      toast.error("Verification failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="border-border/80 shadow-sm">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl tracking-tight">
          Enter verification code
        </CardTitle>
        <CardDescription>
          Enter the 6-digit code we sent to your email. Demo code:{" "}
          <span className="font-medium text-foreground">{DEMO_OTP}</span>
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="otp-0">One-time password</Label>
          <div
            className="flex justify-between gap-2"
            role="group"
            aria-label="6-digit verification code"
          >
            {digits.map((digit, index) => (
              <Input
                key={index}
                id={`otp-${index}`}
                ref={(el) => {
                  inputsRef.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                autoComplete={index === 0 ? "one-time-code" : "off"}
                maxLength={1}
                value={digit}
                onChange={(e) => updateDigit(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                aria-invalid={!!error}
                className={cn(
                  "h-12 w-11 px-0 text-center text-lg font-semibold tabular-nums sm:w-12",
                  error && "border-destructive"
                )}
              />
            ))}
          </div>
          {error && (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          )}
        </div>
      </CardContent>

      <CardFooter className="flex flex-col gap-4">
        <Button
          type="button"
          className="w-full"
          disabled={isSubmitting}
          onClick={handleVerify}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="animate-spin" />
              Verifying…
            </>
          ) : (
            "Verify"
          )}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          <Link
            href="/verify-email"
            className="font-medium text-primary hover:underline"
          >
            Back to email verification
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
