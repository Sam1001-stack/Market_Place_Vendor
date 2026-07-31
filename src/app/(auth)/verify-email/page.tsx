"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, MailCheck } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function VerifyEmailPage() {
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);
  const [resending, setResending] = useState(false);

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
  }, []);

  const handleResend = async () => {
    setResending(true);
    await new Promise((r) => setTimeout(r, 700));
    setResending(false);
    toast.success("Verification email sent", {
      description: email
        ? `We sent another link to ${email}.`
        : "Check your inbox for the verification link.",
    });
  };

  return (
    <Card className="border-border/80 shadow-sm">
      <CardHeader className="space-y-3 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
          <MailCheck className="h-6 w-6 text-primary" />
        </div>
        <CardTitle className="text-2xl tracking-tight">
          Verify your email
        </CardTitle>
        <CardDescription className="text-pretty">
          {email ? (
            <>
              We sent a verification message to{" "}
              <span className="font-medium text-foreground">{email}</span>. Open
              the link in that email, then continue to enter your one-time code.
            </>
          ) : (
            <>
              We sent a verification message to your inbox. Open the link, then
              continue to enter your one-time code.
            </>
          )}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-3">
        <Button
          type="button"
          className="w-full"
          onClick={() => router.push("/otp")}
        >
          Continue to verification code
        </Button>
        <Button
          type="button"
          variant="outline"
          className="w-full"
          disabled={resending}
          onClick={handleResend}
        >
          {resending ? (
            <>
              <Loader2 className="animate-spin" />
              Sending…
            </>
          ) : (
            "Resend email"
          )}
        </Button>
      </CardContent>

      <CardFooter className="justify-center">
        <p className="text-sm text-muted-foreground">
          Wrong email?{" "}
          <Link
            href="/register"
            className="font-medium text-primary hover:underline"
          >
            Go back
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
