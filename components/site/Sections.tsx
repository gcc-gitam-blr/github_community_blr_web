import Link from "next/link";
import { CLUB } from "@/lib/config";
import { Reveal } from "@/components/ui/Reveal";
import { EventsYear } from "./EventsYear";
import { FaqIssues } from "./FaqIssues";
import { LearnPath } from "./LearnPath";
import { StickerLid } from "./StickerLid";
import { Sticker } from "@/components/ui/Sticker";
import { SocialLinks } from "./SocialLinks";
import { JoinCard } from "./JoinCard";
import { UpdateTag } from "./UpdateTag";
import { getUpdates, updateDate } from "@/lib/updates";

export function Head({ tag, title, children, light = false }: { tag: string; title: React.ReactNode; children?: React.ReactNode; light?: boolean }) {
  return (
    <Reveal className="mb-[clamp(36px,5vw,60px)] max-w-[760px]">
      <span className={`font-mono text-[13px] ${light ? "text-brand" : "text-ink-2"}`}>{tag}</span>
      <h2 className="mt-4 text-[clamp(38px,5.6vw,68px)]">{title}</h2>
      {children && <p className={`mt-5 max-w-[58ch] text-[19px] ${light ? "text-[#a9b3ad]" : "text-ink-2"}`}>{children}</p>}
    </Reveal>
  );
}
const pad = "py-[clamp(64px,8vw,112px)]";
const wrap = "mx-auto w-full max-w-[1240px] px-5 md:px-[clamp(20px,5vw,72px)]";

export function About() {
  return (
    <section id="about" className={pad}>
      <div className={`${wrap} grid grid-cols-[minmax(0,1fr)] items-center gap-[clamp(36px,6vw,88px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]`}>
        <div>
          <Head tag="// about the club" title={<>A community that <em className="hl">commits</em> to each other.</>}>
            We&apos;re the GitHub Community Club at GITAM University Bengaluru: students helping students learn the tools real software teams use. You don&apos;t need any experience: we start from the basics and build up together.
          </Head>
          <Reveal delay={0.1}>
            <p className="mb-4 font-mono text-[13px] text-ink-2">What we do</p>
            <ul className="grid gap-3">
              {CLUB.whatWeDo.map((w, i) => (
                <li key={w.title} className="flex gap-4 rounded-[14px] border border-line bg-white p-4">
                  <span className="grid h-10 w-10 flex-none place-items-center rounded-full border-2 border-ink font-mono text-[13px] font-bold" style={{ background: ["#b9e0f7", "#d9c8f7", "#bfeedd"][i] }}>{String(i + 1).padStart(2, "0")}</span>
                  <div><h3 className="text-[19px]">{w.title}</h3><p className="mt-1 text-[15.5px] leading-snug text-ink-2">{w.text}</p></div>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
        <Reveal delay={0.1}><StickerLid /></Reveal>
      </div>
    </section>
  );
}

/* Everything here comes from the Plan of Action's workshops and the club calendar. */
export function Learn() {
  return (
    <section id="learn" className={`${pad} bg-soft`}>
      <div className={wrap}>
        <div className="flex items-end justify-between gap-6">
          <Head tag="// what you'll learn" title={<>One branch,<br />six commits.</>}>Start at <code className="font-mono text-[.9em]">git init</code>, finish with something you can tag and show. Every session in the year moves you one commit along.</Head>
          <Sticker name="professor" size={150} tilt={6} className="mb-12 hidden md:block" alt="" />
        </div>
        <LearnPath />
        <p className="mt-12 flex flex-wrap gap-x-8 gap-y-2 text-[17px]"><Link href="/learn" className="font-semibold text-link hover:underline">Free resources &amp; a Git cheat sheet →</Link><Link href="/contribute" className="font-semibold text-link hover:underline">Find a beginner-friendly issue →</Link></p>
      </div>
    </section>
  );
}

/** The two newest posts from content/updates, under the calendar. */
function LatestUpdates() {
  const posts = getUpdates().slice(0, 2);
  if (!posts.length) return null;
  return (
    <div className="mt-10">
      <div className="flex items-baseline justify-between gap-4 border-b border-line pb-3">
        <h3 className="font-mono text-[13px] font-normal text-ink-3">{"// latest updates"}</h3>
        <Link href="/updates" className="text-[14.5px] font-semibold text-link hover:underline">All updates →</Link>
      </div>
      <ul className="grid md:grid-cols-2 md:gap-8">
        {posts.map((p) => (
          <li key={p.slug} className="border-b border-line py-5 md:border-0">
            <p className="flex items-center gap-3 text-[13.5px] text-ink-2"><time dateTime={p.date}>{updateDate(p.date)}</time><UpdateTag tag={p.tag} /></p>
            <Link href={`/updates/${p.slug}`} className="mt-2 block font-display text-[21px] font-bold leading-snug hover:underline hover:underline-offset-4">{p.title}</Link>
            <p className="mt-1.5 text-[15.5px] leading-relaxed text-ink-2">{p.summary}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Events() {
  const epoch = CLUB.events.find((event) => event.href === "/epoch");
  return (
    <section id="events" className={pad}>
      <div className={wrap}>
        <Head tag="// events · 2026-27" title={<>The year, as a<br />contribution graph.</>}>Green squares mark event days. Gold marks Epoch&apos;s month. Pick a square to see what&apos;s on.</Head>
        <EventsYear />
        <LatestUpdates />
        {CLUB.lumaCalendar && <a href={CLUB.lumaCalendar} target="_blank" rel="noopener" className="mt-6 inline-flex items-center gap-2 font-semibold text-link hover:underline">Follow the club on Luma ↗</a>}
        {CLUB.lumaEpochCalendar && !epoch?.lumaPending && <a href={CLUB.lumaEpochCalendar} target="_blank" rel="noopener" className="ml-6 mt-6 inline-flex items-center gap-2 font-semibold text-link hover:underline">Epoch on Luma ↗</a>}
      </div>
    </section>
  );
}

interface Repo { name: string; description: string | null; language: string | null; stars: number; url: string }

/** Live from the club's GitHub organisation. Returns [] when no org is configured, so the section is not shown at all. */
async function getRepos(): Promise<Repo[]> {
  if (!CLUB.githubOrg) return [];
  try {
    const res = await fetch(`https://api.github.com/orgs/${CLUB.githubOrg}/repos?sort=updated&per_page=30`, { next: { revalidate: 3600 } });
    if (!res.ok) return [];
    const j = (await res.json()) as { name: string; description: string | null; language: string | null; stargazers_count: number; html_url: string; fork: boolean; archived: boolean }[];
    // real projects only: no forks, archived repos or the org's .github settings repo
    return j.filter((r) => !r.fork && !r.archived && !r.name.startsWith(".")).map((r) => ({ name: r.name, description: r.description, language: r.language, stars: r.stargazers_count, url: r.html_url }));
  } catch { return []; }
}

/** Member projects the core team featured (public_projects), cached for an hour like the repositories. */
interface Featured { id: number; title: string; summary: string; status: string; repo_url: string | null; team_count: number; club: boolean }
async function getFeatured(): Promise<Featured[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return [];
  try {
    const res = await fetch(`${url}/rest/v1/rpc/public_projects`, { method: "POST", headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: "{}", next: { revalidate: 3600 } });
    const j = res.ok ? await res.json() : [];
    return Array.isArray(j) ? (j as Featured[]) : [];
  } catch { return []; }
}

export async function Projects() {
  const [repos, featured] = await Promise.all([getRepos(), getFeatured()]);
  // one lonely repository with no stars reads as "nothing here": wait for a member project or a second repository
  if (!featured.length && repos.length < 2) return null;
  return (
    <section id="projects" className={`${pad} bg-soft`}>
      <div className={wrap}>
        <Head tag="// projects" title={<>Built in<br />the open.</>}>{featured.length ? "What members built together, and our repositories on GitHub. Star one, fork one, open a pull request." : "Live from our GitHub organisation, most recently updated first. Every one takes pull requests, including from beginners."}</Head>
        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {featured.slice(0, 3).map((p, i) => (
            <Reveal as="li" key={`p${p.id}`} delay={(i % 3) * 0.08}>
              <a href="/projects" className="flex min-h-[200px] flex-col gap-3.5 rounded-[18px] border-2 border-ink bg-white p-[26px] transition duration-300 hover:-translate-y-1.5">
                <span className="w-fit rounded-full bg-[#dafbe1] px-2.5 py-0.5 text-[12.5px] font-semibold text-[#116329]">{p.club ? "Club project" : "Built by members"} · {p.team_count} {p.team_count === 1 ? "person" : "people"}</span>
                <h3 className="text-[20px] leading-snug">{p.title}</h3>
                <p className="flex-1 text-[15.5px] text-ink-2">{p.summary}</p>
              </a>
            </Reveal>
          ))}
          {repos.slice(0, Math.max(0, 6 - Math.min(featured.length, 3))).map((r, i) => (
            <Reveal as="li" key={r.name} delay={(i % 3) * 0.08}>
              <a href={r.url} target="_blank" rel="noopener" className="flex min-h-[200px] flex-col gap-3.5 rounded-[18px] border border-line bg-white p-[26px] transition duration-300 hover:-translate-y-1.5 hover:border-ink hover:shadow-[0_8px_30px_-12px_rgba(11,11,15,.18)]">
                <h3 className="break-all font-mono text-lg font-bold tracking-tight text-link">{r.name}</h3>
                <p className="flex-1 text-[15.5px] text-ink-2">{r.description || "No description yet."}</p>
                <div className="flex gap-[18px] font-mono text-[13px] text-ink-3">
                  {r.language && <span className="before:mr-[7px] before:inline-block before:h-2.5 before:w-2.5 before:rounded-full before:bg-node-purple">{r.language}</span>}
                  <span>★ {r.stars}</span>
                </div>
              </a>
            </Reveal>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
          <a href={`${CLUB.githubUrl}/${CLUB.githubOrg}`} target="_blank" rel="noopener" className="inline-flex items-center gap-2 font-semibold text-link hover:underline">See all our repositories on GitHub →</a>
          <a href="/projects" className="inline-flex items-center gap-2 font-semibold text-link hover:underline">Projects built by members →</a>
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className={`${pad} bg-soft`}>
      <div className={`${wrap} grid grid-cols-[minmax(0,1fr)] items-start gap-[clamp(36px,6vw,88px)] lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.4fr)]`}>
        <div className="lg:sticky lg:top-28">
          <Head tag="// faq" title="Questions, answered.">Closed issues from people who asked before you.</Head>
          <Sticker name="support" size={130} tilt={-6} className="hidden lg:block" alt="" />
        </div>
        <Reveal><FaqIssues /></Reveal>
      </div>
    </section>
  );
}

/* The one place to join: headline on the left, the form on the right. */
export function Join() {
  return (
    <section id="join" className="overflow-hidden border-t-2 border-ink bg-brand py-[clamp(64px,9vw,120px)]">
      <div className={`${wrap} grid grid-cols-[minmax(0,1fr)] items-center gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)]`}>
        <Reveal>
          <h2 className="text-[clamp(44px,6.6vw,96px)] leading-[.95]">Your first commit takes ten seconds<span className="animate-blink">&gt;_</span></h2>
          <p className="mt-6 max-w-[40ch] text-[19px] text-ink/80">Your name and your email. That&apos;s all it takes to join. We&apos;ll send a welcome with the next session and the WhatsApp link; your GitHub username can come later.</p>
          {CLUB.joinUrl && <a href={CLUB.joinUrl} target="_blank" rel="noopener" className="press lift mt-8 inline-flex items-center gap-2 rounded-md border-2 border-ink bg-white px-5 py-3 font-display font-bold">Join the WhatsApp community →</a>}
          <div className="mt-8"><p className="mb-3 font-mono text-[13px] text-ink">Follow us for event updates:</p><SocialLinks /></div>
          <Sticker name="welcome" size={170} tilt={-5} className="mt-8 hidden lg:block" alt="" />
        </Reveal>
        <Reveal delay={0.1}><JoinCard /></Reveal>
      </div>
    </section>
  );
}
