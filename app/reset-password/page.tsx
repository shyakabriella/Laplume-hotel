import AuthLayout from "@/components/account/AuthLayout";
import PasswordForm from "@/components/account/PasswordForm";
export const metadata = {
  title: "Reset password",
  referrer: "no-referrer" as const,
};
export default function Page() {
  return (
    <AuthLayout title="Reset password">
      <PasswordForm mode="reset" />
    </AuthLayout>
  );
}
