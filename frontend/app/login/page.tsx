import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
import { AuthShell } from "@/components/AuthShell";

export const metadata: Metadata = {
  title: "Login — AquaSite",
  description:
    "Sign in to AquaSite to evaluate candidate AI data center locations with water-stress and uncertainty-quantified models.",
};

export default function LoginPage() {
  return (
    <AuthShell
      activeRoute="login"
      eyebrow="Workspace Access"
      asideTitle="Return to your siting analysis."
      asideDescription="Sign in to inspect candidate location scores, compare seasonal direct and indirect water footprints, and review basin-level pipeline simulations."
    >
      <AuthForm mode="login" />
    </AuthShell>
  );
}
