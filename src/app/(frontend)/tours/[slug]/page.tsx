import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import React from 'react'

import config from '@/payload.config'
import type { Destination, Media, Review, Tour } from '@/payload-types'
import { BookingForm } from '../../BookingForm'
import { ReviewForm } from '../../ReviewForm'
import '../../styles.css'

export const dynamic = 'force-dynamic'

function getMediaUrl(media: string | Media | null | undefined): string | null {
  if (!media || typeof media === 'string') return null
  return media.url ?? null
}

function formatPrice(price: number, currency?: string | null): string {
  const symbol = currency === 'INR' ? '₹' : currency === 'EUR' ? '€' : '$'
  return `${symbol}${price.toLocaleString()}`
}

export default async function TourDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const payloadConfig = await config
  const payload = await getPayload({ config: payloadConfig })

  const tourRes = await payload.find({
    collection: 'tours',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
  })

  const tour = tourRes.docs[0] as Tour | undefined
  if (!tour) notFound()

  const reviewsRes = await payload.find({
    collection: 'reviews',
    where: { tour: { equals: tour.id } },
    sort: '-createdAt',
    depth: 1,
  })

  const reviews = reviewsRes.docs as Review[]
  const destination =
    typeof tour.destination === 'string' ? null : (tour.destination as Destination)
  const coverUrl = getMediaUrl(tour.coverImage)

  return (
    <div className="site">
      <header className="navbar">
        <Link className="brand" href="/">
          <span className="brandDot" />
          Wanderlust
        </Link>
        <nav className="navLinks">
          <Link href="/#destinations">Destinations</Link>
          <Link href="/#tours">Tours</Link>
          <Link href="#book">Book Now</Link>
          <Link className="navCta" href={payloadConfig.routes.admin}>
            Admin Panel
          </Link>
        </nav>
      </header>

      <main>
        <section className="detailHero">
          <div className="detailHeroInner">
            <Link className="backLink" href="/#tours">
              ← Back to Tours
            </Link>
            <p className="eyebrow">
              {destination ? (
                <Link href={`/destinations/${destination.slug}`}>
                  {destination.title}, {destination.country}
                </Link>
              ) : (
                'Tour Package'
              )}
              {' · '}
              {tour.duration}
            </p>
            <h1>{tour.title}</h1>
            {tour.summary && <p className="subtitle">{tour.summary}</p>}
            <div className="detailMeta">
              <span className="detailPrice">{formatPrice(tour.price, tour.currency)}</span>
              {tour.maxGroupSize && (
                <span className="pill">Up to {tour.maxGroupSize} guests</span>
              )}
              <span className="pill">{reviews.length} review{reviews.length === 1 ? '' : 's'}</span>
            </div>
          </div>
        </section>

        <section className="section">
          {coverUrl && (
            <div className="detailCover">
              <img alt={tour.title} src={coverUrl} />
            </div>
          )}

          {tour.highlights && tour.highlights.length > 0 && (
            <div className="infoCard">
              <h2>Trip Highlights</h2>
              <ul className="highlightsList">
                {tour.highlights.map((h, i) => (
                  <li key={h.id ?? i}>{h.item}</li>
                ))}
              </ul>
            </div>
          )}

          <div id="book">
            <BookingForm
              defaultTourId={String(tour.id)}
              tours={[
                {
                  id: String(tour.id),
                  title: tour.title,
                  price: tour.price,
                  currency: tour.currency,
                },
              ]}
            />
          </div>
        </section>

        <section className="section sectionAlt" id="reviews">
          <div className="sectionHeader">
            <div>
              <p className="eyebrow">Traveler Feedback</p>
              <h2>Reviews for {tour.title}</h2>
            </div>
            <a className="manageLink" href={`${payloadConfig.routes.admin}/collections/reviews`}>
              Manage in Admin →
            </a>
          </div>

          {reviews.length === 0 ? (
            <div className="emptyState">
              <p>No reviews for this tour yet. Be the first to share your experience!</p>
            </div>
          ) : (
            <div className="grid">
              {reviews.map((review) => (
                <article className="reviewCard" key={review.id}>
                  <p className="stars">{'★'.repeat(Math.min(5, Math.max(1, review.rating)))}</p>
                  <p className="reviewComment">“{review.comment}”</p>
                  <div className="reviewAuthor">
                    <strong>{review.authorName}</strong>
                    <span>{review.location || 'Verified Traveler'}</span>
                  </div>
                </article>
              ))}
            </div>
          )}

          <ReviewForm
            tours={[{ id: String(tour.id), title: tour.title }]}
          />
        </section>
      </main>

      <footer className="footer">
        <p>© {new Date().getFullYear()} Wanderlust Travel. Powered by Payload CMS &amp; Next.js.</p>
        <a href={payloadConfig.routes.admin}>Go to Admin Panel</a>
      </footer>
    </div>
  )
}
