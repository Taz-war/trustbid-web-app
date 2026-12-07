import { RoleLoginForm } from "@/components/auth/RoleLoginForm";

export default function PmLoginPage() {
  return (
    <RoleLoginForm
      role="PM"
      portalTitle="Property Manager Sign In"
      portalSubtitle="Post RFPs, compare bids, and manage your properties."
      demoEmail="pm@oakbrookproperties.com"
    />
  );
}
