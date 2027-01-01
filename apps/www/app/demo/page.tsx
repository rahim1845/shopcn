import Link from "next/link";
import { CategoryCard } from "@/registry/category-card/category-card";
import { ProductGrid } from "@/registry/product-grid/product-grid";
import { ShopTheLook } from "@/registry/shop-the-look/shop-the-look";
import { categories, featured, look, productsByCategory, secondPhoto } from "./lib/catalog";

export default function DemoHome() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-[#141a16]">
        <img
          src="/img/demo/hero.webp"
          alt=""
          fetchPriority="high"
          className="absolute inset-0 -z-20 size-full object-cover object-[86%_center] md:object-right"
        />
        {/* Keeps the white text readable over the photo. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-b from-black/75 via-black/45 to-black/10 md:bg-gradient-to-r md:from-black/65 md:via-black/30 md:to-transparent"
        />
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 pb-72 pt-14 md:py-40">
          <h1 className="max-w-xl text-balance text-4xl font-semibold tracking-tight text-white sm:text-6xl">
            Field-tested goods for the long haul.
          </h1>
          <p className="max-w-md text-pretty text-lg text-white/85">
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
              className="inline-flex h-11 items-center justify-center rounded-md border border-white/50 bg-black/35 px-6 text-sm font-medium text-white transition-colors hover:bg-black/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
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
                imageAspect="1 / 1"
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
        <ProductGrid products={featured} hoverImage={secondPhoto} hrefBase="/demo/products" columns={{ mobile: 2, desktop: 4 }} />
      </section>

      {/* Shop the look */}
      <section className="mx-auto w-full max-w-6xl px-4 py-12">
        <ShopTheLook
          image={look.image}
          items={look.items}
          hrefBase="/demo/products"
          labels={{ listTitle: "By the door, ready to go" }}
          className="md:grid md:grid-cols-2 md:items-center md:gap-14 md:space-y-0 [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:tracking-tight"
        />
      </section>

      {/* Repairs */}
      <section className="mx-auto w-full max-w-6xl px-4 py-12">
        <div className="grid items-center gap-8 md:grid-cols-2 md:gap-14">
          <div className="md:order-last">
            <img
              src="/img/demo/workshop.webp"
              alt="Olive waxed jacket on a workbench with a patch being stitched on, beside thread, shears and a tin of wax"
              loading="lazy"
              width={1120}
              height={616}
              className="aspect-[4/3] w-full rounded-lg object-cover"
            />
          </div>
          <div>
            <h2 className="text-balance text-2xl font-semibold tracking-tight">Built to be repaired, not replaced</h2>
            <dl className="mt-6 space-y-5">
              {[
                { h: "Small batches", p: "Garment-dyed in runs of a few hundred, so no two pieces are exactly alike." },
                { h: "Waxed for weather", p: "10oz canvas that sheds rain now, and can be waxed again for years to come." },
                { h: "Fixed at cost", p: "Send anything back and we mend it for what the repair costs us." },
              ].map((b) => (
                <div key={b.h}>
                  <dt className="font-medium">{b.h}</dt>
                  <dd className="mt-1 text-pretty text-sm text-muted-foreground">{b.p}</dd>
                </div>
              ))}
            </dl>
            <Link
              href="/demo/help/shipping-returns"
              className="mt-6 inline-block text-sm underline underline-offset-4 hover:text-muted-foreground"
            >
              How repairs and returns work
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
