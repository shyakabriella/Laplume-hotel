import AuthLayout from "@/components/account/AuthLayout";
import type { Metadata } from "next";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Log In",
  description: "Sign in to your La Plume Hotel account.",
};

export default function LoginPage() {
  return (
    <AuthLayout
      title={
        <>
          Welcome <em className="text-[#796748]">back</em>
        </>
      }
    >
      <LoginForm />
    </AuthLayout>
  );
}
