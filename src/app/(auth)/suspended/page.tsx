import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function SuspendedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA] px-4">
      <Card className="w-full max-w-md border-amber-300 bg-white shadow-sm rounded-md">
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-amber-900">
            Chapter Access Suspended
          </CardTitle>
          <CardDescription>
            Your chapter&apos;s TrustedBid subscription is currently suspended due to a lapsed payment.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-zinc-600">
          <p>
            Please contact your BOMA chapter administrator to update the billing method and restore access.
          </p>
          <Link href="/admin/login" className="inline-block font-medium text-[#0E3A5D] hover:underline">
            BOMA Team Admin Sign In →
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
