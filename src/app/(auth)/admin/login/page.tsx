import { RoleLoginForm } from "@/components/auth/RoleLoginForm";

export default function AdminLoginPage() {
  return (
    <RoleLoginForm
      role="BOMA_TEAM"
      portalTitle="BOMA Team Console"
      portalSubtitle="Chapter staff administration, member access, and reporting."
      demoEmail="admin@bomasuburbanchicago.org"
    />
  );
}
