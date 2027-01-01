
import type { Metadata } from "next";
import Image from "next/image";

import { RegisterForm } from "@/components/auth/register-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { DotGrid } from "@/components/shared/dot-grid";
import { Logo } from "@/components/shared/logo";

export const metadata: Metadata = {
  title: "Sign Up | RepFlow",
  description:
    "Create your RepFlow account and start your personalized fitness journey.",
};

export default function RegisterPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-10 lg:p-0">
      <DotGrid className="opacity-70" />

      <Card className="relative mx-auto flex w-full max-w-5xl flex-col overflow-hidden rounded-2xl p-0 shadow-2xl lg:flex-row">
        {/* Left Side: Illustration */}
        <div className="relative hidden flex-col items-center justify-center overflow-hidden border-r border-border bg-secondary/20 p-12 lg:flex lg:w-1/2">
          <div className="pointer-events-none absolute inset-0 bg-primary/5" />

          <div className="relative z-10 w-full max-w-[320px]">
            <Image
              src="/clipart/undraw_healthy-lifestyle_8zpg.svg"
              alt="Healthy lifestyle illustration"
              width={320}
              height={320}
              priority
              className="h-auto w-full drop-shadow-md"
            />
          </div>

          <div className="relative z-10 mt-10 text-center">
            <h2 className="font-display text-2xl font-bold">
              Start Your Journey
            </h2>

            <p className="mx-auto mt-2 max-w-xs text-sm text-muted-foreground">
              Create an account to track your progress and get customized
              fitness plans.
            </p>
          </div>
        </div>

        {/* Right Side: Register Form */}
        <div className="flex w-full flex-col justify-center p-6 sm:p-12 lg:w-1/2">
          <div className="mb-8 flex justify-center lg:justify-start">
            <Logo href="/" size="lg" />
          </div>

          <CardHeader className="mb-6 space-y-2 p-0 text-center lg:text-left">
            <p className="font-mono text-[0.7rem] uppercase tracking-[0.25em] text-primary">
              Get started
            </p>

            <CardTitle className="font-display text-2xl font-bold sm:text-3xl">
              Create your account
            </CardTitle>

            <CardDescription className="text-sm">
              Start your personalized fitness journey.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-0">
            <RegisterForm />
          </CardContent>
        </div>
      </Card>
    </div>
  );
}
