import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
import { AuthShell } from "@/components/AuthShell";

export const metadata: Metadata = {
  title: "Register — AquaSite",
  description:
    "Create an AquaSite account to access the open, reproducible framework for water-stress-aware AI data center siting.",
};

export default function RegisterPage() {
  return (
    <AuthShell
      activeRoute="register"
      eyebrow="Open Research Access"
      asideTitle="Join the AquaSite framework."
      asideDescription="Create an account to explore original indices and open-data models built from scratch for transparent, water-conscious AI infrastructure planning."
    >
      <AuthForm mode="register" />
    </AuthShell>
  );
}
