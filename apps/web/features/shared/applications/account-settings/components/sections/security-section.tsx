"use client";

import { TabsContent } from "@cloudvault/ui/components/tabs";
import { useHasPassword } from "../../hooks/use-has-password";
import ChangePasswordForm from "../security/change-password-form";

export default function SecuritySection() {
  const hasPassword = useHasPassword();

  if (!hasPassword) return null;

  return (
    <TabsContent value="security" className="flex flex-col gap-8">
      <div className="flex flex-col gap-1">
        <h3>Security</h3>
        <p className="description">
          Change your password. You&apos;ll stay signed in on this device.
        </p>
      </div>
      <ChangePasswordForm />
    </TabsContent>
  );
}
