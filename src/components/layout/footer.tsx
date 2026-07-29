import { APP_NAME } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="border-t py-6">
      <div className="mx-auto max-w-screen-xl px-4 sm:px-6">
        <p className="text-center text-xs text-muted-foreground">
          {APP_NAME} — The AI Software Engineering Workspace
        </p>
      </div>
    </footer>
  );
}
