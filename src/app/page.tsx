export default function Home() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-white font-sans text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <header className="border-b border-zinc-200 dark:border-zinc-800">
        <div className="mx-auto flex w-full max-w-3xl items-center px-5 py-4 sm:px-6">
          <span className="text-base font-semibold tracking-tight">
            Star Legends
          </span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-5 py-14 sm:px-6 sm:py-20">
        <h1 className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
          Star Legends Contributions
        </h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-zinc-600 dark:text-zinc-400 sm:text-lg sm:leading-8">
          Support a cause by contributing any amount toward its goal, paid
          securely by mobile money or card. No account needed.
        </p>

        <section
          aria-labelledby="active-contributions"
          className="mt-14 border-t border-zinc-200 pt-8 dark:border-zinc-800"
        >
          <h2
            id="active-contributions"
            className="text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
          >
            Active contributions
          </h2>
          <p className="mt-4 text-base leading-7 text-zinc-600 dark:text-zinc-400">
            Active contributions will appear here.
          </p>
        </section>
      </main>

      <footer className="border-t border-zinc-200 dark:border-zinc-800">
        <div className="mx-auto w-full max-w-3xl px-5 py-5 text-sm text-zinc-500 dark:text-zinc-400 sm:px-6">
          Star Legends
        </div>
      </footer>
    </div>
  );
}
