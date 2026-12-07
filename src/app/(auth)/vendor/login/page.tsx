import { RoleLoginForm } from "@/components/auth/RoleLoginForm";

export default function VendorLoginPage() {
  return (
    <RoleLoginForm
      role="VENDOR"
      portalTitle="Vendor Partner Sign In"
      portalSubtitle="View matching RFP opportunities and submit bids."
      demoEmail="bids@midwestmechanical.com"
    />
  );
}
