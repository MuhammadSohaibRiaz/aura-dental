import { SearchIcon } from "@/components/ui/icons";

/**
 * Plain GET form to /search — works without JavaScript. The /search page
 * (noindex) does the client-side fuzzy matching.
 */
export function SearchForm({ id, className = "" }: { id: string; className?: string }) {
  return (
    <form action="/search" method="get" role="search" className={`relative ${className}`}>
      <label htmlFor={id} className="sr-only">
        Search instruments
      </label>
      <input
        id={id}
        type="search"
        name="q"
        autoComplete="off"
        enterKeyHint="search"
        placeholder="Search tweezers, scissors, probe…"
        className="h-11 w-full rounded-full border border-steel-200 bg-steel-50 pr-11 pl-4 text-base text-steel-900 placeholder:text-steel-500 focus:border-accent-600 focus:bg-white focus:outline-none sm:text-sm"
      />
      <button
        type="submit"
        aria-label="Search"
        className="absolute top-0 right-0 inline-flex size-11 items-center justify-center rounded-full text-steel-600 hover:text-accent-700"
      >
        <SearchIcon className="size-5" />
      </button>
    </form>
  );
}
