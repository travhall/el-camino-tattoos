import Link from "next/link";
import { BookingStatus } from "@/components/booking-status";
import { Photo } from "@/components/photo";
import { PhotoPlaceholder } from "@/components/photo-placeholder";
import type { Artist } from "@/lib/content";

/** `headingLevel` follows the page: h3 under a section's h2, h2 under the page h1. */
export function ArtistCard({
  artist,
  headingLevel = 3,
}: {
  artist: Artist;
  headingLevel?: 2 | 3;
}) {
  const Heading = `h${headingLevel}` as const;
  return (
    <Link href={`/artists/${artist.slug}`} className="artist-card">
      <div className="artist-card__media">
        {artist.photo ? (
          <Photo
            src={artist.photo}
            alt="" // decorative: the artist's name is the link text beside it
            fill
            sizes="(min-width: 768px) 33vw, 100vw"
            className="image-cover"
          />
        ) : (
          <PhotoPlaceholder />
        )}
      </div>
      {/* The details sit in a panel over the photo's lower edge. */}
      <div className="artist-card__details">
        {/* Rolls over to a gold copy while the card is hovered or focused, as
            the nav does (.nav-roll); the copy is hidden from assistive tech. */}
        <Heading className="artist-card__name">
          <span className="nav-roll">
            <span className="nav-roll__label">{artist.name}</span>
            <span className="nav-roll__copy" aria-hidden="true">
              {artist.name}
            </span>
          </span>
        </Heading>
        {artist.specialties.length > 0 && (
          <p className="artist-card__meta">{artist.specialties.join(", ")}</p>
        )}
        {artist.role === "guest" && artist.visitDates && (
          <p className="artist-card__meta">Guest · {artist.visitDates}</p>
        )}
        {artist.booking && <BookingStatus booking={artist.booking} compact />}
      </div>
    </Link>
  );
}
