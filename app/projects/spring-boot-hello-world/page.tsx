import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Github } from "@/components/BrandIcons";
import { Markdown } from "@/components/Markdown";

/*
 * FDE project write-up: the repo's README, fetched and rendered at build time (static export).
 * Edit the README in the source repo; the next deploy of this site picks it up.
 */
export const dynamic = "force-static";

const REPO = "d4rkr0n1n/spring-boot-hello-world";
const BRANCH = "main";
const README_URL = `https://raw.githubusercontent.com/${REPO}/refs/heads/${BRANCH}/README.md`;
const REPO_URL = `https://github.com/${REPO}`;
const LIVE_URL = "https://spring-boot-hello-world-main-k2cm.onrender.com/hello";
const summary = "A minimal Spring Boot service taken all the way to production: containerised, signed, published to GHCR, deployed to Render, with automated releases and versioning.";
const tags = ["SPRING BOOT", "JAVA", "MAVEN", "DOCKER", "GHCR", "COSIGN", "GITHUB ACTIONS", "RENDER"];

export const metadata: Metadata = {
  title: "Spring Boot Hello World — Mridul Roy",
  description: summary,
  alternates: { canonical: "/projects/spring-boot-hello-world" },
  openGraph: { title: "Spring Boot Hello World / FDE Project", description: summary, url: "/projects/spring-boot-hello-world", siteName: "Mridul Roy", type: "article", images: [{ url: "/og.png", width: 1200, height: 630, type: "image/png" }] },
  twitter: { card: "summary_large_image", title: "Spring Boot Hello World / FDE Project", description: summary, images: [{ url: "/og.png", width: 1200, height: 630, type: "image/png" }] },
};

async function getReadme() {
  const res = await fetch(README_URL, { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to fetch ${README_URL}: ${res.status}`);
  // The page header already shows the title, so drop the README's own H1.
  return (await res.text()).replace(/^\s*#\s+.*\n/, "");
}

export default async function SpringBootHelloWorld() {
  const readme = await getReadme();
  return (
    <main className="min-h-screen overflow-x-clip bg-void text-cream">
      <div className="fixed inset-0 pointer-events-none grid-bg opacity-40" />
      <div className="relative z-10">
        <header className="sticky top-0 z-40 border-b border-line bg-void/90 backdrop-blur-xl"><div className="mx-auto flex h-18.5 max-w-330 items-center justify-between px-5 sm:px-8 lg:px-12"><Link href="/" className="flex items-center gap-3" aria-label="Mridul Roy home"><span className="flex h-9 w-9 items-center justify-center rounded-md border border-phosphor/50 bg-phosphor/10 font-bold text-phosphor">M<span className="animate-blink">_</span></span><span className="text-sm font-medium tracking-[-.04em]">MRIDUL<span className="text-phosphor">.</span>ROY</span></Link><Link href="/#work" className="flex items-center gap-2 text-[11px] text-faded hover:text-phosphor"><ArrowLeft size={13}/> /WORK</Link></div></header>
        <article className="mx-auto max-w-[860px] px-5 pb-28 pt-16 sm:px-8">
          <div className="section-label">FDE PROJECT / CASE FILE</div>
          <h1 className="mt-5 break-words font-sans text-4xl font-bold leading-[.95] tracking-[-.07em] sm:text-6xl">SPRING BOOT <span className="text-phosphor glow-text">HELLO WORLD_</span></h1>
          <p className="mt-6 max-w-[640px] text-sm leading-7 text-faded">{summary}</p>
          <div className="mt-6 flex flex-wrap gap-2">{tags.map((t) => <span key={t} className="tag">{t}</span>)}</div>
          <div className="mt-8 flex flex-wrap gap-3 border-b border-line pb-10 text-[11px]"><a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 border border-line bg-surface px-4 py-3 text-cream transition-colors hover:border-phosphor/60 hover:text-phosphor"><Github size={14}/> SOURCE <ArrowUpRight size={12}/></a><a href={LIVE_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 bg-phosphor px-4 py-3 font-medium text-void transition-shadow hover:shadow-glow">LIVE DEPLOYMENT <ArrowUpRight size={12}/></a></div>
          <Markdown repo={REPO} branch={BRANCH}>{readme}</Markdown>
          <p className="mt-14 border-t border-line pt-6 text-[10px] tracking-widest text-[#697d6b]">// RENDERED FROM <a href={`${REPO_URL}/blob/${BRANCH}/README.md`} target="_blank" rel="noopener noreferrer" className="text-faded hover:text-phosphor">README.MD</a> AT BUILD TIME.</p>
        </article>
      </div>
    </main>
  );
}
