import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ChangePasswordForm } from "./ChangePasswordForm";
import { SetPasswordForm } from "./SetPasswordForm";

// Demo accounts: shown but locked (the API would answer 403 anyway).
// Google-only players: "set a password" instead of "change".
export function PasswordCard({
  hasPassword,
  isDemo,
}: {
  hasPassword: boolean;
  isDemo: boolean;
}) {
  const setMode = !hasPassword && !isDemo;
  return (
    <Card>
      <CardHeader>
        <CardTitle>{setMode ? "Add a password" : "Change password"}</CardTitle>
        <CardDescription>
          {isDemo
            ? "Demo accounts are shared by everyone trying the app, so their password can't be changed."
            : setMode
              ? "You signed up with Google. Add a password to also log in with your email."
              : "You'll stay logged in here. Other devices are logged out."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {setMode ? (
          <SetPasswordForm />
        ) : (
          <ChangePasswordForm variant="profile" disabled={isDemo} />
        )}
      </CardContent>
    </Card>
  );
}
