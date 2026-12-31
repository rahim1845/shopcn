import { galleryItems } from "@/lib/gallery";
import { ComponentsIndex } from "./components-index";

export const metadata = {
  title: "Components",
  description: "Every shopcn commerce component, live. Try one, restyle it, then copy its prompt or code.",
};

export default function ComponentsIndexPage() {
  const items = galleryItems();
  return (
    <main className="mx-auto max-w-[88rem] px-4 pb-6 pt-10 sm:px-6 md:pt-16">
      <header className="mb-8 max-w-2xl">
        <h1 className="text-4xl font-semibold tracking-[-0.035em] md:text-5xl">Components</h1>
        <p className="mt-3 text-pretty text-lg text-muted-foreground">
          All {items.length}, live. Try one, restyle it, then copy its prompt or code.
        </p>
      </header>
      <ComponentsIndex items={items} />
    </main>
  );
}
