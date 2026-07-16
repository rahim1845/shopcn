import { listItemNames, loadItem } from "@/lib/registry-data";
import { SidebarNav } from "./sidebar-nav";
import type { SidebarGroup } from "./sidebar-nav";

/**
 * shadcn-style docs shell: sticky left sidebar (sections + component list)
 * with the content pane beside it. Sidebar collapses under the content on
 * small screens (no horizontal overflow at 375px).
 */
export default function DocsLayout({ children }: { children: React.ReactNode }) {
  const componentLinks = listItemNames()
    .map((name) => loadItem(name))
    .filter((item) => item?.meta?.shopcn?.context)
    .map((item) => ({ label: item!.title, href: `/components/${item!.name}` }));

  const groups: SidebarGroup[] = [
    {
      title: "Sections",
      links: [
        { label: "Introduction", href: "/" },
        { label: "Components", href: "/components" },
        { label: "Demo store", href: "/demo" },
        { label: "registry.json", href: "/registry.json", external: true },
      ],
    },
    { title: "Components", links: componentLinks },
  ];

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 md:flex-row md:gap-10">
      {/* Below md the nav collapses to a "Browse docs" toggle (see SidebarNav),
          so it must not reserve a full-height sticky column there. */}
      <aside className="shrink-0 py-4 md:sticky md:top-14 md:h-[calc(100vh-3.5rem)] md:w-56 md:overflow-y-auto md:py-8">
        <SidebarNav groups={groups} />
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
