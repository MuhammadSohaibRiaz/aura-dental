import type { MDXComponents } from "mdx/types";
import Link from "next/link";

/** Global MDX components (required by @next/mdx). Styling comes from <Prose>. */
const components: MDXComponents = {
  a: ({ href = "", children, ...rest }) =>
    href.startsWith("/") ? (
      <Link href={href} {...rest}>
        {children}
      </Link>
    ) : (
      <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
      </a>
    ),
  table: (props) => (
    // Focusable so keyboard users can scroll wide tables on small screens.
    <div className="my-6 overflow-x-auto" tabIndex={0} role="region" aria-label="Table">
      <table className="w-full min-w-[480px] border-collapse text-sm" {...props} />
    </div>
  ),
  th: (props) => (
    <th
      className="border-b-2 border-steel-200 px-3 py-2 text-left font-semibold text-steel-900"
      {...props}
    />
  ),
  td: (props) => <td className="border-b border-steel-100 px-3 py-2 align-top" {...props} />,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
