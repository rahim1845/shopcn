import Link from "next/link";
import { CategoryCard } from "@/registry/category-card/category-card";
import { ProductGrid } from "@/registry/product-grid/product-grid";
import { categories, featured, productsByCategory } from "./lib/catalog";

export default function DemoHome() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section
        className="relative overflow-hidden"
        style={{
          backgroundImage: "url(/img/demo/hero.svg)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-24 sm:py-32">
          <p className="font-mono text-xs uppercase tracking-widest text-white/70">
            Built to be repaired, not replaced
          </p>
          <h1 className="max-w-2xl text-balance text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Field-tested goods for the long haul.
          </h1>
          <p className="max-w-xl text-pretty text-lg text-white/80">
            Garment-dyed apparel, waxed canvas carry, and stoneware for camp and
            desk. Made in small batches, guaranteed for life.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/demo/products"
              className="inline-flex h-11 items-center justify-center rounded-md bg-background px-6 text-sm font-medium text-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
            >
              Shop all
            </Link>
            <Link
              href="/demo/products?category=apparel"
              className="inline-flex h-11 items-center justify-center rounded-md border border-white/40 px-6 text-sm font-medium text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              New in apparel
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto w-full max-w-6xl px-4 py-16">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl font-semibold tracking-tight">Shop by category</h2>
          <Link href="/demo/products" className="text-sm underline underline-offset-4 hover:text-muted-foreground">
            View all
          </Link>
        </div>
        <ul className="grid list-none grid-cols-2 gap-4 p-0 lg:grid-cols-4">
          {categories.map((cat) => (
            <li key={cat.id}>
              <CategoryCard
                label={cat.label}
                href={`/demo/products?category=${cat.id}`}
                image={cat.image}
                productCount={productsByCategory(cat.id).length}
              />
            </li>
          ))}
        </ul>
      </section>

      {/* Featured */}
      <section className="mx-auto w-full max-w-6xl px-4 pb-8">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl font-semibold tracking-tight">Featured</h2>
          <Link href="/demo/products" className="text-sm underline underline-offset-4 hover:text-muted-foreground">
            Shop all {" →"}
          </Link>
        </div>
        <ProductGrid products={featured} hrefBase="/demo/products" columns={{ mobile: 2, desktop: 4 }} />
      </section>

      {/* Editorial band */}
      <section className="mx-auto w-full max-w-6xl px-4 py-16">
        <div className="grid gap-8 rounded-lg border border-border bg-muted/30 p-8 sm:grid-cols-3">
          {[
            { h: "Small batches", p: "Garment-dyed in runs of a few hundred, so no two pieces are exactly alike." },
            { h: "Waxed for weather", p: "10oz canvas that sheds rain now and re-waxes to new for years to come." },
            { h: "Fixed, not tossed", p: "Send anything back for at-cost repair — the most sustainable product is the one you keep." },
          ].map((b) => (
            <div key={b.h} className="space-y-2">
              <h3 className="text-sm font-semibold">{b.h}</h3>
              <p className="text-sm text-muted-foreground">{b.p}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
