import Link from "next/link";
import { listItemNames, loadItem } from "@/lib/registry-data";

export const metadata = { title: "Components — shopcn" };

export default function ComponentsIndex() {
  const components = listItemNames()
    .map((name) => loadItem(name))
    .filter((item) => item?.meta?.shopcn?.context);

  return (
    <main className="mx-auto max-w-3xl space-y-8 px-6 py-12">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Components</h1>
        <p className="text-muted-foreground">
          {components.length} of 38 planned commerce components. Every one ships
          with a context.json — the same file that generates this page teaches
          AI agents to use the component correctly.
        </p>
      </header>
      <ul className="divide-y divide-border">
        {components.map((item) => (
          <li key={item!.name}>
            <Link
              href={`/components/${item!.name}`}
              className="group flex flex-col gap-1 py-4"
            >
              <span className="font-medium underline-offset-4 group-hover:underline">
                {item!.title}
              </span>
              <span className="line-clamp-2 text-sm text-muted-foreground">
                {item!.description}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
