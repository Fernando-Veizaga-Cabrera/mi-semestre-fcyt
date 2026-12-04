import { Link } from "react-router";
import {
  formatEntrySubtitle,
  type SearchEntry,
} from "@/shared/services/search";
import { HighlightedText } from "@/shared/views/components/HighlightedText";
import { Badge } from "@/shared/views/components/ui/badge";
import { Button } from "@/shared/views/components/ui/button";
import { Card, CardContent } from "@/shared/views/components/ui/card";

export const SearchResultCard = ({
  entry,
  query,
}: {
  entry: SearchEntry;
  query: string;
}) => {
  const isSubject = entry.type === "subject";
  const href = isSubject
    ? `/oferta?materia=${entry.id}`
    : `/docentes/${entry.id}`;

  return (
    <Card className="py-0 shadow-card ring-border-soft">
      <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <Badge
            className={
              isSubject
                ? "mt-0.5 bg-accent text-brand"
                : "mt-0.5 bg-muted text-muted-foreground"
            }
          >
            {isSubject ? "MATERIA" : "DOCENTE"}
          </Badge>

          <div className="min-w-0">
            <h3 className="text-base font-semibold leading-snug">
              <HighlightedText text={entry.title} query={query} />
              {entry.type === "subject" && (
                <span className="font-medium text-muted-foreground">
                  {" "}
                  · {entry.code}
                </span>
              )}
            </h3>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {formatEntrySubtitle(entry)}
            </p>
          </div>
        </div>

        <Button
          asChild
          variant="outline"
          className="w-full border-border-strong bg-card text-brand hover:border-brand hover:bg-accent sm:w-auto"
        >
          <Link to={href}>
            {isSubject ? "Ver grupos" : "Ver ficha"}
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
};
