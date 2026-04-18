import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Clock, LogOut } from "lucide-react";

export function PendingPage() {
  const { clear } = useInternetIdentity();

  return (
    <div className="min-h-screen flex items-center justify-center bg-background dark p-4">
      <div className="w-full max-w-sm space-y-8 text-center">
        <div className="w-14 h-14 rounded-full bg-warning/15 border border-warning/30 flex items-center justify-center mx-auto">
          <Clock className="w-7 h-7 text-warning" />
        </div>
        <Card className="bg-card border-border shadow-elevated">
          <CardHeader>
            <CardTitle className="font-display text-xl">
              Account Pending
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Your account hasn't been assigned a role yet. Please contact your
              administrator to get access to AttendSmart.
            </p>
            <div className="bg-muted/40 rounded-md p-3 border border-border">
              <p className="text-xs text-muted-foreground font-mono">
                Your Identity Principal has been registered. An admin needs to
                assign you a role (Student or Teacher) before you can proceed.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              className="w-full gap-2"
              onClick={() => clear()}
              data-ocid="pending.logout_button"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
