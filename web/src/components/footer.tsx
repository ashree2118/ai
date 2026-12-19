import { site } from "@/content/site";

export function Footer() {
  return (
    <footer className="border-t border-foreground/10 px-6 py-10 text-center text-sm text-foreground/70">
      <p>
        <a className="underline-offset-4 hover:underline" href={site.repoUrl}>Source on GitHub</a>
        {" · "}
        <a className="underline-offset-4 hover:underline" href={site.archUrl}>Architecture</a>
      </p>
      <p className="mt-2">Built by ashree2118</p>
    </footer>
  );
}
