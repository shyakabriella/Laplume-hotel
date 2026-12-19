import AuthLayout from "@/components/account/AuthLayout";
import PasswordForm from "@/components/account/PasswordForm";
export const metadata = {
  title: "Forgot password",
  referrer: "no-referrer" as const,
};
export default function Page() {
  return (
    <AuthLayout title="Forgot password">
      <PasswordForm mode="forgot" />
    </AuthLayout>
  );
}
