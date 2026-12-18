import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon, CalendarIcon, FileZipIcon, LinkExternalIcon, LocationIcon, TagIcon } from "@primer/octicons-react";
import { Nav } from "@/components/site/Nav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { NodeIcon } from "@/components/ui/GitGraph";
import { Sticker } from "@/components/ui/Sticker";
import { CLUB, commitHash } from "@/lib/config";
import { EVENTS, eventDate, eventSlug, eventTag, findEvent } from "@/lib/events";
import { SITE_URL } from "@/lib/site";
import { breadcrumbJsonLd } from "@/lib/breadcrumb";
import { ShareButton } from "./ShareButton";
import { LatestBadge } from "./LatestBadge";
import { FeedbackForm } from "./FeedbackForm";
import { Upcoming } from "@/components/site/Upcoming";
import { JoinStrip } from "@/components/site/QuickJoin";
import { Recap } from "@/components/site/Recap";

/* Each event is a "release" of the club: a tag, release notes, and assets (calendar file, link). */
export const dynamicParams = false;
export const generateStaticParams = () => EVENTS.map((e) => ({ slug: eventSlug(e) }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const e = findEvent((await params).slug);
  if (!e) return {};
  // a long event title plus the full brand suffix runs past Google's SERP cutoff, so a long one gets the short suffix instead
  const title = `${e.title} · GitHub Community Club BLR`.length > 60 ? { absolute: `${e.title} · GCC BLR` } : e.title;
  return { title, description: `${eventDate(e)} · ${e.where}. ${e.text}`, openGraph: { title: e.title, description: e.text, type: "article" } };
}

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const e = findEvent((await params).slug);
  if (!e) notFound();
  const i = EVENTS.indexOf(e), prev = EVENTS[i - 1], next = EVENTS[i + 1];
  const url = `${SITE_URL}/events/${eventSlug(e)}`;

  // schema.org Event — lets search engines show the date and place.
  // e.dateLabel means the page itself only commits to month precision (e.g. "February 2027 · dates to be
  // announced"), so the machine-readable date must match that, not assert the day from e.date as fact.
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Event", name: e.title, description: e.text,
    startDate: e.dateLabel ? e.date.slice(0, 7) : e.date, ...(e.dateLabel ? {} : { endDate: e.date }),
    eventStatus: "https://schema.org/EventScheduled", eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: { "@type": "Place", name: "GITAM University, Bengaluru", address: { "@type": "PostalAddress", addressLocality: "Bengaluru", addressRegion: "Karnataka", addressCountry: "IN" } },
    organizer: { "@type": "Organization", name: CLUB.name, url: SITE_URL }, url,
    image: `${url}/opengraph-image`, ...(e.luma ? { offers: { "@type": "Offer", url: e.luma, availability: "https://schema.org/InStock" } } : {}),
  };
  const breadcrumb = breadcrumbJsonLd([{ name: "Events", path: "/#events" }, { name: e.title, path: `/events/${eventSlug(e)}` }]);

  return (
    <>
      <Nav />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <main className="mx-auto w-full max-w-[1040px] px-5 pb-24 pt-[120px] md:px-10">
        <Link href="/#events" className="mb-8 inline-flex items-center gap-2 text-[14px] text-link hover:underline"><ArrowLeftIcon size={16} />All events</Link>

        <div className="grid gap-8 md:grid-cols-[180px_1fr]">
          {/* left rail: the tag, like GitHub's releases list */}
          <aside className="flex flex-row flex-wrap items-center gap-x-5 gap-y-2 text-[14px] text-ink-2 md:flex-col md:items-start md:gap-3 md:pt-2">
            <span className="font-semibold text-ink">{eventDate(e, { day: "numeric", month: "short", year: "numeric" })}</span>
            <span className="inline-flex items-center gap-1.5 font-mono"><TagIcon size={16} />{eventTag(e)}</span>
            <span className="inline-flex items-center gap-1.5 font-mono text-ink-3"><span className="rotate-90 inline-block"><NodeIcon shape={e.shape} color={e.color} size={16} /></span>{commitHash(e.title + e.date)}</span>
          </aside>

          <article className="relative rounded-[12px] border border-line bg-white">
            <Sticker name={e.href ? "adventure" : "agenda"} size={110} tilt={8} className="absolute -right-4 -top-10 hidden sm:block" alt="" />
            <header className="border-b border-line p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-[clamp(30px,4.4vw,46px)] leading-[1.05]">{e.title}</h1>
                <LatestBadge date={e.date} flagship={!!e.href} />
              </div>
              <p className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-[15px] text-ink-2">
                <span className="inline-flex items-center gap-1.5"><CalendarIcon size={16} />{eventDate(e)}</span>
                <span className="inline-flex items-center gap-1.5"><LocationIcon size={16} />{e.where}</span>
                <span className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[12px]">{e.type}</span>
              </p>
            </header>

            <div className="p-6 sm:p-8">
              <h2 className="text-[20px]">Release notes</h2>
              <p className="mt-3 max-w-[62ch] text-[17px] leading-relaxed text-ink-2">{e.text}</p>
              {e.tentative && <p className="mt-4 text-[15px] text-ink-2">We aim to confirm the date at least one week in advance whenever possible.</p>}
              {e.lumaPending && !e.href && <Upcoming date={e.date}><p className="mt-4 text-[15px] text-ink-2">We&apos;ll share registration details here once the Luma listing is updated.</p></Upcoming>}
              {!e.lumaPending && (e.luma || CLUB.lumaCalendar) && (
                <Upcoming date={e.date}><a href={e.luma || CLUB.lumaCalendar} target="_blank" rel="noopener" className="press mr-3 mt-6 inline-flex items-center gap-2 rounded-md bg-[#1a7f37] px-5 py-3 font-display font-bold text-white">{e.luma ? "RSVP on Luma" : "See it on Luma"} ↗</a></Upcoming>
              )}
              {e.href && (
                <Link href={e.href} className="press mt-6 inline-flex items-center gap-2 rounded-md bg-ink px-5 py-3 font-display font-bold text-[#ffc933]">Open Epoch →</Link>
              )}

              <details open className="mt-8 rounded-lg border border-line">
                <summary className="cursor-pointer select-none px-4 py-3 text-[15px] font-semibold">Assets <span className="ml-1 rounded-full bg-soft px-2 py-0.5 text-[12px] font-normal text-ink-3">3</span></summary>
                <ul className="divide-y divide-line border-t border-line text-[14.5px]">
                  <li><a href={`/events/${eventSlug(e)}/event.ics`} download className="flex items-center gap-3 px-4 py-3 text-link hover:bg-soft"><FileZipIcon size={16} /><span className="flex-1 font-semibold">{eventSlug(e)}.ics</span><span className="text-ink-3">Add to calendar</span></a></li>
                  <li><a href="/calendar.ics" download className="flex items-center gap-3 px-4 py-3 text-link hover:bg-soft"><FileZipIcon size={16} /><span className="flex-1 font-semibold">github-community-club-2026-27.ics</span><span className="text-ink-3">All {EVENTS.length} events</span></a></li>
                  <li className="flex items-center gap-3 px-4 py-3"><LinkExternalIcon size={16} /><span className="flex-1 font-semibold">Share this event</span><ShareButton url={url} title={e.title} /></li>
                </ul>
              </details>
            </div>
          </article>
        </div>

        {e.recap && <Recap event={e} recap={e.recap} />}
        {!e.dateLabel && <FeedbackForm date={e.date} title={e.title} />}

        {/* older / newer, like navigating releases */}
        <nav aria-label="More events" className="mt-10 grid gap-3 sm:grid-cols-2">
          {prev ? <Link href={`/events/${eventSlug(prev)}`} className="rounded-[12px] border border-line p-4 transition hover:border-ink"><span className="text-[13px] text-ink-3">← Earlier · {eventTag(prev)}</span><span className="mt-1 block font-semibold">{prev.title}</span></Link> : <span />}
          {next && <Link href={`/events/${eventSlug(next)}`} className="rounded-[12px] border border-line p-4 text-right transition hover:border-ink"><span className="text-[13px] text-ink-3">Later · {eventTag(next)} →</span><span className="mt-1 block font-semibold">{next.title}</span></Link>}
        </nav>
        <JoinStrip title="Not a member yet?" text="Hear about every session first, and get a hand with your first pull request." />
      </main>
      <SiteFooter />
    </>
  );
}
