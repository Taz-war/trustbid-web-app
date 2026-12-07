import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md border-border bg-card shadow-sm rounded-md">
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-primary">Email Verified</CardTitle>
          <CardDescription>Your work email address has been confirmed.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Link href="/pm/login" className="inline-block text-sm font-medium text-primary hover:underline">
            Continue to Sign In →
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
