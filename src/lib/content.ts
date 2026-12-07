import { createReader } from "@keystatic/core/reader";
import { cache } from "react";
import config from "../../keystatic.config";
import { dayHours, type WeeklyHours, weekdays } from "./hours";
import { type SocialLink, type SocialPlatform, socialLink } from "./socials";
import { versionedImageSrc } from "./versioned-src";

const reader = createReader(process.cwd(), config);

export type Artist = {
  slug: string;
  name: string;
  photo: string | null;
  specialties: readonly string[];
  bio: string;
  instagram: string;
  order: number;
  role: "resident" | "apprentice" | "guest";
  visitDates: string;
  /** Instagram first, then the artist's other links; invalid ones dropped. */
  links: SocialLink[];
  /** null when the artist chose not to show one. */
  booking: { status: BookingStatus; note: string } | null;
  startedYear: number | null;
  favorites: readonly string[];
  walkIns: string;
};

export type BookingStatus = "open" | "waitlist" | "closed";

export type Piece = {
  slug: string;
  title: string;
  artistSlug: string;
  image: string;
  featured: boolean;
  /** Ticked for the homepage filmstrip (see getFilmstripPieces). */
  filmstrip: boolean;
  style: string;
  placement: string;
  date: string | null;
};

/**
 * Accepts what an editor might paste ("name", "@name", or a profile URL) and
 * returns a bare handle, or "" when it isn't a valid Instagram username.
 */
export function normalizeInstagramHandle(raw: string): string {
  const handle = raw
    .trim()
    .replace(/^(?:https?:\/\/)?(?:www\.)?instagram\.com\//i, "")
    .replace(/^@/, "")
    .replace(/[/?#].*$/, "");
  return /^[A-Za-z0-9._]{1,30}$/.test(handle) ? handle : "";
}

export const getArtists = cache(async (): Promise<Artist[]> => {
  const entries = await reader.collections.artists.all();
  return entries
    .map(({ slug, entry }) => ({
      slug,
      name: entry.name,
      photo: entry.photo,
      specialties: entry.specialties,
      bio: entry.bio,
      instagram: normalizeInstagramHandle(entry.instagram),
      order: entry.order ?? 100,
      role: entry.role ?? "resident",
      visitDates: entry.visitDates,
      links: [
        socialLink("instagram", entry.instagram),
        ...entry.links.map((link) =>
          socialLink(link.platform as SocialPlatform, link.url, link.label),
        ),
      ].filter((link): link is SocialLink => link !== null),
      booking:
        entry.booking.status === "hidden"
          ? null
          : { status: entry.booking.status, note: entry.booking.note.trim() },
      startedYear: entry.startedYear ?? null,
      favorites: entry.favorites.map((f) => f.trim()).filter(Boolean),
      walkIns: entry.walkIns.trim(),
    }))
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
});

export const getArtist = cache(async (slug: string) => {
  const artists = await getArtists();
  return artists.find((artist) => artist.slug === slug) ?? null;
});

/** Featured pieces first, then newest. Pieces missing an artist or image are skipped. */
export const getPieces = cache(async (): Promise<Piece[]> => {
  const entries = await reader.collections.pieces.all();
  return entries
    .flatMap(({ slug, entry }) =>
      entry.artist && entry.image
        ? [
            {
              slug,
              title: entry.title,
              artistSlug: entry.artist,
              image: entry.image,
              featured: entry.featured,
              filmstrip: entry.filmstrip,
              style: entry.style,
              placement: entry.placement,
              date: entry.date,
            },
          ]
        : [],
    )
    .sort(
      (a, b) =>
        Number(b.featured) - Number(a.featured) ||
        (b.date ?? "").localeCompare(a.date ?? ""),
    );
});

/**
 * Pieces for the homepage filmstrip: the ticked ones in portfolio order, or
 * the first pieces when none are ticked, so the strip is never empty while
 * there is work.
 */
export const getFilmstripPieces = cache(async (limit = 9) => {
  const pieces = await getPieces();
  const ticked = pieces.filter((piece) => piece.filmstrip);
  return (ticked.length > 0 ? ticked : pieces).slice(0, limit);
});

export const getPiecesByArtist = cache(async (artistSlug: string) => {
  const pieces = await getPieces();
  return pieces.filter((piece) => piece.artistSlug === artistSlug);
});

/**
 * The artist's featured work at the top of their page: their ticked pieces
 * first (newest first), topped up with their newest others to `limit`, so
 * one tick never leaves the row with a single frame.
 */
export const getFeaturedPieces = cache(
  async (artistSlug: string, limit = 3) => {
    const pieces = await getPiecesByArtist(artistSlug);
    const ticked = pieces.filter((piece) => piece.featured);
    const rest = pieces.filter((piece) => !piece.featured);
    return [...ticked, ...rest].slice(0, limit);
  },
);

export const getPiece = cache(async (slug: string) => {
  const pieces = await getPieces();
  return pieces.find((piece) => piece.slug === slug) ?? null;
});

const pageEntries = {
  home: reader.singletons.pageHome,
  artists: reader.singletons.pageArtists,
  portfolio: reader.singletons.pagePortfolio,
  aftercare: reader.singletons.pageAftercare,
  faq: reader.singletons.pageFaq,
  contact: reader.singletons.pageContact,
};

export type HeroPage = keyof typeof pageEntries;

export type HeroButton = { label: string; href: string };

export type HeroContent = {
  eyebrow: string;
  heading: string;
  intro: string;
  buttons: readonly HeroButton[];
  /** null when the page has no photo, or the photo has no description. */
  image: { src: string; alt: string; position: "left" | "right" } | null;
};

/**
 * One page's hero, from that page's entry under Pages in Keystatic. Every
 * field may be empty; a button is kept only with both a label and a link,
 * and a photo only with a description (it is content, so it needs alt text).
 */
export const getHero = cache(async (page: HeroPage): Promise<HeroContent> => {
  const entry = (await pageEntries[page].read())?.hero;
  const buttons = [entry?.primary, entry?.secondary].flatMap((button) =>
    button?.label.trim() && button.href.trim()
      ? [{ label: button.label.trim(), href: button.href.trim() }]
      : [],
  );
  const alt = entry?.imageAlt.trim() ?? "";
  return {
    eyebrow: entry?.eyebrow.trim() ?? "",
    heading: entry?.heading.trim() ?? "",
    intro: entry?.intro.trim() ?? "",
    buttons,
    image:
      entry?.image && alt
        ? {
            src: entry.image,
            alt,
            position: entry.imagePosition === "left" ? "left" : "right",
          }
        : null,
  };
});

export type HomeContent = {
  /** The artists section; empty fields are hidden or fall back. */
  artists: {
    eyebrow: string;
    heading: string;
    intro: string;
    buttonLabel: string;
    /** Up to three collage photos; empty falls back to the artists' photos. */
    photos: readonly { src: string; alt: string }[];
  };
  /** The numbered steps at the foot of the page; no items hides it. */
  steps: {
    /** Small gold label above the heading; empty hides it. */
    eyebrow: string;
    heading: string;
    items: readonly { title: string; text: string }[];
    /** The request-form button under the steps; empty hides it. */
    buttonLabel: string;
  };
};

/** The home page's own content besides its hero (Pages → Home in Keystatic). */
export const getHome = cache(async (): Promise<HomeContent> => {
  const entry = await reader.singletons.pageHome.read();
  return {
    artists: {
      eyebrow: entry?.artists.eyebrow.trim() ?? "",
      heading: entry?.artists.heading.trim() ?? "",
      intro: entry?.artists.intro.trim() ?? "",
      buttonLabel: entry?.artists.buttonLabel.trim() ?? "",
      photos: await Promise.all(
        (entry?.artists.photos ?? [])
          .map((photo) => ({ src: photo.image ?? "", alt: photo.alt.trim() }))
          .filter((photo) => photo.src && photo.alt)
          .slice(0, 3)
          .map(async (photo) => ({
            ...photo,
            src: await versionedImageSrc(photo.src),
          })),
      ),
    },
    steps: {
      eyebrow: entry?.steps.eyebrow.trim() ?? "",
      heading: entry?.steps.heading.trim() ?? "",
      items: (entry?.steps.items ?? [])
        .map((item) => ({ title: item.title.trim(), text: item.text.trim() }))
        .filter((item) => item.title),
      buttonLabel: entry?.steps.buttonLabel.trim() ?? "",
    },
  };
});

/** Splits a multiline Keystatic text field into paragraphs at blank lines. */
function paragraphs(text: string | undefined): string[] {
  return (text ?? "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export type FaqQuestion = {
  question: string;
  answer: string[];
  /** The id for /faq#anchor; generated from the question when not set. */
  anchor: string;
};

export type FaqSection = { heading: string; questions: FaqQuestion[] };

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** The FAQ page's grouped questions (Pages → FAQ in Keystatic). */
export const getFaq = cache(async (): Promise<FaqSection[]> => {
  const entry = await reader.singletons.pageFaq.read();
  return (entry?.sections ?? [])
    .map((section) => ({
      heading: section.heading.trim(),
      questions: section.questions
        .map((q) => ({
          question: q.question.trim(),
          answer: paragraphs(q.answer),
          anchor: slugify(q.anchor.trim() || q.question),
        }))
        .filter((q) => q.question && q.answer.length > 0),
    }))
    .filter((section) => section.questions.length > 0);
});

export type AftercareContent = {
  steps: { title: string; text: string[] }[];
  /** Hidden when it has no text. */
  warning: { heading: string; text: string[] };
};

/** The Aftercare page's steps and warning (Pages → Aftercare in Keystatic). */
export const getAftercare = cache(async (): Promise<AftercareContent> => {
  const entry = await reader.singletons.pageAftercare.read();
  return {
    steps: (entry?.steps ?? [])
      .map((step) => ({
        title: step.title.trim(),
        text: paragraphs(step.text),
      }))
      .filter((step) => step.title),
    warning: {
      heading: entry?.warning.heading.trim() ?? "",
      text: paragraphs(entry?.warning.text),
    },
  };
});

export type ClosingPanel = {
  heading: string;
  intro: string;
  buttonLabel: string;
};

export type ArtistsPageContent = {
  /** For clients unsure who to ask. */
  match: ClosingPanel;
  /** For tattooers asking about a guest spot; hidden without a heading. */
  guests: ClosingPanel;
};

/** The Artists page's panels besides its hero (Pages → Artists in Keystatic). */
export const getArtistsPage = cache(async (): Promise<ArtistsPageContent> => {
  const entry = await reader.singletons.pageArtists.read();
  const panel = (p?: ClosingPanel): ClosingPanel => ({
    heading: p?.heading.trim() ?? "",
    intro: p?.intro.trim() ?? "",
    buttonLabel: p?.buttonLabel.trim() ?? "",
  });
  return { match: panel(entry?.match), guests: panel(entry?.guests) };
});

export type Site = {
  description: string;
  /** The short lines in the footer's strip. */
  promises: readonly string[];
  phone: string;
  email: string;
  street: string;
  city: string;
  region: string;
  postalCode: string;
  hours: WeeklyHours;
  walkIns: boolean;
  walkInNote: string;
  consultationNote: string;
  depositAmount: number | null;
  socials: SocialLink[];
};

/**
 * Shop details, gathered from the entries under Shop in Keystatic
 * (Contact & location, Hours & booking, Social links, Promises, Search &
 * sharing).
 * Every field may be empty.
 */
export const getSite = cache(async (): Promise<Site> => {
  const [contact, booking, socials, promises, search] = await Promise.all([
    reader.singletons.shopContact.read(),
    reader.singletons.shopHours.read(),
    reader.singletons.shopSocials.read(),
    reader.singletons.shopPromises.read(),
    reader.singletons.shopSearch.read(),
  ]);
  return {
    description: search?.description ?? "",
    promises: (promises?.promises ?? []).map((p) => p.trim()).filter(Boolean),
    phone: contact?.phone ?? "",
    email: contact?.email ?? "",
    street: contact?.street ?? "",
    city: contact?.city ?? "",
    region: contact?.region ?? "",
    postalCode: contact?.postalCode ?? "",
    hours: Object.fromEntries(
      weekdays.map((day) => {
        const h = booking?.hours?.[day];
        return [day, h?.open ? dayHours(h.opens, h.closes) : null];
      }),
    ) as WeeklyHours,
    walkIns: booking?.walkIns ?? false,
    walkInNote: booking?.walkInNote ?? "",
    consultationNote: booking?.consultationNote ?? "",
    depositAmount: booking?.depositAmount ?? null,
    socials: (socials?.links ?? [])
      .map((s) => socialLink(s.platform as SocialPlatform, s.url, s.label))
      .filter((s): s is SocialLink => s !== null),
  };
});
