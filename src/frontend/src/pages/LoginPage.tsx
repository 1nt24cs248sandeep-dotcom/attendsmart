import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { ShieldCheck } from "lucide-react";

export function LoginPage() {
  const { login, loginStatus } = useInternetIdentity();

  return (
    <div className="min-h-screen flex items-center justify-center bg-background dark p-4 relative overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0 opacity-10">
        <img
          src="/assets/generated/attendsmart-hero.dim_800x600.png"
          alt=""
          className="w-full h-full object-cover"
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/95 to-background/60" />

      <div className="w-full max-w-sm space-y-8 relative z-10">
        {/* Logo */}
        <div className="text-center space-y-3">
          <div className="w-14 h-14 rounded-xl bg-primary/20 border border-primary/40 flex items-center justify-center mx-auto glow-primary">
            <ShieldCheck className="w-7 h-7 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold font-display tracking-tight text-foreground">
              AttendSmart
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Attendance Management System
            </p>
          </div>
        </div>

        <Card className="bg-card border-border shadow-elevated">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold font-display">
              Sign in to continue
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Use Internet Identity to securely authenticate. Your identity is
              cryptographically verified.
            </p>
            <Button
              type="button"
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold glow-primary transition-smooth"
              onClick={() => login()}
              disabled={loginStatus === "logging-in"}
              data-ocid="login.submit_button"
            >
              {loginStatus === "logging-in"
                ? "Connecting…"
                : "Sign in with Internet Identity"}
            </Button>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground">
          Powered by the Internet Computer · No passwords stored
        </p>
      </div>
    </div>
  );
}
