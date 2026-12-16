import { TabsContent } from "@cloudvault/ui/components/tabs";
import { Separator } from "@cloudvault/ui/components/separator";
import ChangeEmailForm from "../profile/change-email-form";
import ProfileInfoForm from "../profile/profile-info-form";
import ProfileAvatar from "../profile-avatar";

export default function ProfileSection() {
  return (
    <TabsContent value="profile" className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h3>Profile</h3>
        <p className="description">Update your personal details.</p>
      </div>
      <ProfileAvatar />
      <ProfileInfoForm />
      <Separator className="max-w-xl" />
      <ChangeEmailForm />
    </TabsContent>
  );
}
