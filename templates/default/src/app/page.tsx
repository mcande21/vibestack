import { CircleCheckIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { APP_DESCRIPTION, APP_NAME } from "@/lib/app-config";
import { describeProblems, env } from "@/lib/env";

export default function LandingPage() {
  // Set-up notes are for the person building the app, not for its visitors.
  const setupNotes =
    process.env.NODE_ENV === "development" ? describeProblems(env) : [];

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 px-4 py-16 sm:px-6">
      <div className="flex w-full max-w-md flex-col items-center gap-4 text-center">
        <Badge variant="secondary">
          <CircleCheckIcon aria-hidden="true" />
          Your app is running
        </Badge>
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          {APP_NAME}
        </h1>
        <p className="text-base text-pretty text-muted-foreground">
          {APP_DESCRIPTION}
        </p>
      </div>

      {setupNotes.length > 0 ? (
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Still to set up</CardTitle>
            <CardDescription>
              Only you see this, while you are building. The page works without
              it.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              {setupNotes.map((note) => (
                <li key={note} className="break-words">
                  {note}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ) : null}
    </main>
  );
}
