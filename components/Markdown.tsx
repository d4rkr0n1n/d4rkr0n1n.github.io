import type { Element, ElementContent } from "hast";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

/*
 * Renders GitHub Markdown (a project's README) with the portfolio's terminal styling.
 * Same approach as the blog (react-markdown + remark-gfm, rendered at build time).
 * Relative links and images resolve against the source repo, so `LICENSE` or `docs/x.png` still work.
 */

function textOf(node: ElementContent): string {
  if (node.type === "text") return node.value;
  if (node.type === "element") return node.children.map(textOf).join("");
  return "";
}

function resolve(url: string | undefined, base: { blob: string; raw: string }, kind: "link" | "image") {
  if (!url || /^([a-z][a-z0-9+.-]*:|#|\/\/)/i.test(url)) return url;
  return new URL(url.replace(/^\.?\//, ""), kind === "image" ? base.raw : base.blob).toString();
}

function components(base: { blob: string; raw: string }): Components {
  return {
    h1: ({ children }) => <h2 className="mt-14 font-sans text-3xl font-bold tracking-tighter text-cream sm:text-4xl">{children}</h2>,
    h2: ({ children }) => <h2 className="mt-14 flex items-baseline gap-3 border-t border-line pt-8 font-sans text-2xl font-bold tracking-tighter text-cream sm:text-3xl"><span className="font-mono text-sm text-phosphor" aria-hidden="true">##</span>{children}</h2>,
    h3: ({ children }) => <h3 className="mt-10 font-sans text-xl font-bold tracking-[-.04em] text-cream">{children}</h3>,
    p: ({ children }) => <p className="my-5 text-[13px] leading-7 text-[#a7b7a9] sm:text-sm sm:leading-8">{children}</p>,
    strong: ({ children }) => <strong className="font-medium text-cream">{children}</strong>,
    a: ({ href, children }) => { const url = resolve(href, base, "link"); const external = !!url && !url.startsWith("#"); return <a href={url} className="text-phosphor underline decoration-phosphor/30 underline-offset-4 transition-colors hover:decoration-phosphor" {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{children}</a>; },
    // oxlint-disable-next-line nextjs/no-img-element -- the static export has no next/image optimisation
    img: ({ src, alt }) => <img src={resolve(typeof src === "string" ? src : undefined, base, "image")} alt={alt ?? ""} loading="lazy" className="inline-block h-5 align-middle" />,
    ul: ({ children }) => <ul className="my-5 space-y-2 text-[13px] leading-7 text-[#a7b7a9] sm:text-sm [&>li]:relative [&>li]:pl-6 [&>li]:before:absolute [&>li]:before:left-0 [&>li]:before:text-phosphor [&>li]:before:content-['>']">{children}</ul>,
    ol: ({ children }) => <ol className="my-5 list-decimal space-y-3 pl-6 text-[13px] leading-7 text-[#a7b7a9] marker:text-phosphor sm:text-sm">{children}</ol>,
    code: ({ children }) => <code className="rounded-sm border border-[#2a382f] bg-[#151c18] px-1.5 py-0.5 text-[.9em] text-cream">{children}</code>, // inline only; blocks are handled by `pre`
    pre: ({ node }) => {
      const code = node?.children.find((c): c is Element => c.type === "element" && c.tagName === "code");
      if (!code) return null;
      const classes = (code.properties.className as string[] | undefined) ?? [];
      const lang = classes.find((c) => c.startsWith("language-"))?.slice("language-".length);
      const lines = code.children.map(textOf).join("").replace(/\n$/, "").split("\n");
      return (
        <div className="my-6 overflow-hidden rounded-lg border border-line bg-[#090d0c]">
          <div className="flex items-center gap-2 border-b border-line bg-surface px-4 py-2.5 text-[10px] tracking-[.12em] text-faded"><span className="h-2 w-2 rounded-full bg-[#2a382f]" /><span className="h-2 w-2 rounded-full bg-[#2a382f]" /><span className="h-2 w-2 rounded-full bg-phosphor/70" /><span className="ml-2 uppercase">{lang ?? "text"}</span></div>
          <pre className="terminal-scroll overflow-x-auto p-4 text-xs leading-6 text-[#c7d3c8]"><code>{lines.map((line, i) => { const prompt = line.match(/^\$ /); return <span key={i}>{i > 0 && "\n"}{prompt ? <><span className="text-phosphor">$</span>{line.slice(1)}</> : line}</span>; })}</code></pre>
        </div>
      );
    },
    blockquote: ({ children }) => <blockquote className="my-6 border-l-2 border-phosphor/60 bg-surface/60 px-5 py-1 [&>p]:my-3">{children}</blockquote>,
    hr: () => <hr className="my-10 border-line" />,
    table: ({ children }) => <div className="my-6 overflow-x-auto rounded-lg border border-line"><table className="w-full border-collapse text-left text-xs leading-6 [&_tbody_tr]:border-t [&_tbody_tr]:border-line [&_tbody_tr]:align-top">{children}</table></div>,
    thead: ({ children }) => <thead className="bg-surface text-[10px] uppercase tracking-[.15em] text-faded">{children}</thead>,
    tbody: ({ children }) => <tbody className="bg-[#101712] text-[#a7b7a9]">{children}</tbody>,
    th: ({ children }) => <th className="whitespace-nowrap px-4 py-3 font-medium">{children}</th>,
    td: ({ children }) => <td className="px-4 py-3">{children}</td>,
  };
}

/** `repo` is `owner/name`; `branch` is used to resolve relative links and images. */
export function Markdown({ children, repo, branch = "main" }: { children: string; repo: string; branch?: string }) {
  const base = { blob: `https://github.com/${repo}/blob/${branch}/`, raw: `https://raw.githubusercontent.com/${repo}/${branch}/` };
  return <ReactMarkdown remarkPlugins={[remarkGfm]} components={components(base)}>{children}</ReactMarkdown>;
}
