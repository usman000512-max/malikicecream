import { requireUser } from "@/lib/auth";
import { seo } from "@/lib/seo";
import { ProfileForm } from "@/components/forms/profile-form";
import { CloseAccount, PasswordForm } from "@/components/forms/security-forms";
export const metadata = seo("My details", "Your details.", "/account/settings", undefined, true);
export default async function Settings() {
  const user = await requireUser("/account/settings");
  return (
    <><h1 className="h-xl mb-8">My details</h1>
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <section aria-labelledby="contact" className="sheet p-7 md:p-9"><h2 id="contact" className="h-md mb-5">Contact details</h2><ProfileForm name={user.full_name} phone={user.phone ?? ""} email={user.email} /></section>
        <section aria-labelledby="password" className="sheet p-7 md:p-9"><h2 id="password" className="h-md mb-5">Password</h2><PasswordForm /></section>
      </div>
      <section aria-labelledby="close" className="mt-10"><h2 id="close" className="h-md">Leaving?</h2><p className="mb-4 mt-2 max-w-xl">You can close your account and delete the personal details that go with it.</p><CloseAccount /></section></>
  );
}
