import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardContent } from "@/components/ui/card";

interface ComingSoonPageProps {
  title: string;
  description: string;
  specId: string;
  milestone: string;
}

export function ComingSoonPage({ title, description, specId, milestone }: ComingSoonPageProps) {
  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description} />
      <Card className="border-border bg-card shadow-sm rounded-md">
        <CardContent className="p-6 text-sm text-muted-foreground space-y-2">
          <p className="font-medium text-foreground">
            Scheduled for {milestone} (Spec {specId})
          </p>
          <p>
            This route is wired into navigation so there are no 404s. Full functionality will be built once Spec {specId} is approved.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
