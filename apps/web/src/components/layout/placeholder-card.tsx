import { Construction } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type PlaceholderCardProps = {
  userStory: string;
  task: string;
  owner: string;
  sprint?: string;
};

/** Temporary content of a Sprint 0 page. Remove it when the user story is implemented. */
export function PlaceholderCard({ userStory, task, owner, sprint = "Sprint 1" }: PlaceholderCardProps) {
  return (
    <Card className="border-dashed">
      <CardHeader>
        <div className="text-muted-foreground flex items-center gap-2">
          <Construction className="size-4" aria-hidden />
          <CardTitle className="text-base">Page en construction</CardTitle>
        </div>
        <CardDescription>Cette page sera réalisée au {sprint}.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        <Badge variant="secondary">{userStory}</Badge>
        <Badge variant="outline">{task}</Badge>
        <Badge variant="outline">Responsable : {owner}</Badge>
      </CardContent>
    </Card>
  );
}
