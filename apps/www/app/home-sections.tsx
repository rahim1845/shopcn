import Link from "next/link";

const heading = "text-balance text-3xl font-semibold tracking-[-0.035em] md:text-4xl";
const card = "flex flex-col overflow-hidden rounded-[1.75rem] bg-[var(--tile)]";
const pill =
  "inline-flex rounded-full bg-[var(--page)] px-5 py-3 text-sm font-medium transition-colors hover:bg-[var(--tile-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** Four ways the same button can look, drawn with the real accent presets. */
function RestylePicture() {
  const looks = [
    { accent: undefined, radius: "0px" },
    { accent: "blue", radius: "0.5rem" },
    { accent: "emerald", radius: "0.875rem" },
    { accent: "rose", radius: "999px" },
  ];
  return (
    <div aria-hidden="true" className="grid h-full grid-cols-2 content-center gap-3">
      {looks.map(({ accent, radius }) => (
        <span
          key={radius}
          data-accent={accent}
          style={{ borderRadius: radius }}
          className={`py-3 text-center text-sm font-medium ${accent ? "bg-primary text-primary-foreground" : "bg-foreground text-background"}`}
        >
          Add to cart
        </span>
      ))}
    </div>
  );
}

function StatesPicture() {
  const base = "flex h-10 items-center justify-center gap-2 rounded-lg text-sm font-medium";
  return (
    <div aria-hidden="true" className="grid h-full content-center gap-2">
      <span className={`${base} bg-foreground text-background`}>Add to cart</span>
      <span className={`${base} bg-foreground/80 text-background`}>
        <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none" />
        Adding…
      </span>
      <span className={`${base} bg-success text-background`}>Added ✓</span>
      <span className={`${base} border border-border bg-[var(--page)] text-muted-foreground line-through`}>Sold out</span>
    </div>
  );
}

function PromptPicture() {
  return (
    <div aria-hidden="true" className="flex h-full flex-col justify-center gap-2.5 text-sm">
      <span className="ms-auto max-w-[85%] rounded-2xl rounded-ee-md bg-foreground px-4 py-2.5 text-background">
        Add a size picker to the product page
      </span>
      <span className="max-w-[85%] rounded-2xl rounded-es-md bg-[var(--page)] px-4 py-2.5 ring-1 ring-foreground/5">
        Installed <b className="font-semibold">variant-selector</b>. Sold-out sizes stay visible and say why.
      </span>
    </div>
  );
}

const POINTS = [
  { title: "Your agent knows how", text: "Each component carries its own rules, so the agent doesn't guess.", picture: <PromptPicture /> },
  { title: "Every state is there", text: "Loading, sold out, empty and error are already built and tested.", picture: <StatesPicture /> },
  { title: "It takes your brand", text: "One file sets color, corners and type for all of them.", picture: <RestylePicture /> },
];

/** What two agents built from one brief; see /comparison. */
const PROOF = [
  { situation: "A color is sold out", without: "Looks normal and can be clicked", withIt: "Marked sold out, with the reason" },
  { situation: "That size is sold out in that color", without: "You pick it, then get a warning", withIt: "You can't land on it" },
  { situation: "Before you choose a size", without: "One is picked for you, silently", withIt: "Asks you to choose" },
];

export function HomeSections() {
  return (
    <div className="mx-auto mt-24 max-w-[88rem] space-y-24 px-4 sm:px-6 md:mt-32 md:space-y-32">
      <section aria-labelledby="why">
        <h2 id="why" className={`${heading} mb-8 max-w-xl`}>
          The details stores get wrong, already right
        </h2>
        <ul className="grid list-none gap-3.5 p-0 lg:grid-cols-3">
          {POINTS.map((p) => (
            <li key={p.title} className={card}>
              <div className="h-60 px-6 pt-6">{p.picture}</div>
              <div className="p-6">
                <h3 className="font-semibold">{p.title}</h3>
                <p className="mt-1 text-pretty text-muted-foreground">{p.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="proof" className={`${card} gap-8 p-6 md:p-10 lg:grid lg:grid-cols-[1fr_1.6fr] lg:items-center lg:gap-12`}>
        <div>
          <h2 id="proof" className={heading}>
            Same task, two agents
          </h2>
          <p className="mb-6 mt-3 max-w-md text-pretty text-muted-foreground">
            Both built the same product section. Only one could read shopcn.
          </p>
          <Link href="/comparison" className={pill}>
            Try both builds
          </Link>
        </div>
        <ul className="grid list-none gap-2.5 p-0">
          {PROOF.map((row) => (
            <li key={row.situation} className="rounded-2xl bg-[var(--page)] p-4 text-sm">
              <h3 className="font-semibold">{row.situation}</h3>
              <div className="mt-2.5 grid gap-x-6 gap-y-2 sm:grid-cols-2">
                <p className="flex gap-2 text-muted-foreground">
                  <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center rounded-full bg-destructive/10 text-xs font-bold text-destructive">✕</span>
                  <span><span className="sr-only">Without shopcn: </span>{row.without}</span>
                </p>
                <p className="flex gap-2">
                  <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center rounded-full bg-success/15 text-xs font-bold text-success">✓</span>
                  <span><span className="sr-only">With shopcn: </span>{row.withIt}</span>
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="store"
        className="relative isolate overflow-hidden rounded-[1.75rem] bg-[#22362c] text-white"
      >
        <img
          src="/img/demo/hero.webp"
          alt=""
          loading="lazy"
          className="absolute inset-0 -z-10 size-full object-cover object-[72%_60%] max-md:opacity-40"
        />
        <div className="max-w-xl px-6 py-16 md:px-10 md:py-28">
          <h2 id="store" className={heading}>
            See them work together
          </h2>
          <p className="mb-6 mt-3 max-w-md text-pretty text-white/85">
            A whole store, from search to order tracking, built from the components on this site.
          </p>
          <Link
            href="/demo"
            className="inline-flex rounded-full bg-white px-5 py-3 text-sm font-medium text-[#16241d] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#22362c]"
          >
            Open the demo store
          </Link>
        </div>
      </section>
    </div>
  );
}
