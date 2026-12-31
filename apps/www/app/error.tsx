"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 py-20 text-center">
      <h1 className="text-balance text-4xl font-semibold tracking-[-0.035em] md:text-5xl">This page didn&rsquo;t load</h1>
      <p className="mt-4 text-pretty text-lg text-muted-foreground">
        Something broke on our side. Trying again usually fixes it.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-8 rounded-full bg-foreground px-6 py-3 font-medium text-background transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        Try again
      </button>
    </main>
  );
}
