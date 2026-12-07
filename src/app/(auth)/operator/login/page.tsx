import { RoleLoginForm } from "@/components/auth/RoleLoginForm";

export default function OperatorLoginPage() {
  return (
    <RoleLoginForm
      role="OPERATOR"
      portalTitle="TrustedBid Operator Console"
      portalSubtitle="Super-admin tenant provisioning and Novi AMS global sync."
      demoEmail="operator@trustedbid.app"
    />
  );
}
