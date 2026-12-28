import Link from 'next/link'
import { getPayload } from 'payload'
import React from 'react'

import config from '@/payload.config'
import type { Destination, Media, Review, Tour } from '@/payload-types'
import { BookingForm } from './BookingForm'
import { ReviewForm } from './ReviewForm'
import './styles.css'

export const dynamic = 'force-dynamic'

function getMediaUrl(media: string | Media | null | undefined): string | null {
  if (!media || typeof media === 'string') return null
  return media.url ?? null
}

function getDestinationTitle(destination: string | Destination): string {
  if (typeof destination === 'string') return destination
  return destination.title
}

function getTourTitle(tour: string | Tour): string {
  if (typeof tour === 'string') return tour
  return tour.title
}

function formatPrice(price: number, currency?: string | null): string {
  const symbol = currency === 'INR' ? '₹' : currency === 'EUR' ? '€' : '$'
  return `${symbol}${price.toLocaleString()}`
}

export default async function HomePage() {
  const payloadConfig = await config
  const payload = await getPayload({ config: payloadConfig })

  const [destinationsRes, toursRes, reviewsRes] = await Promise.all([
    payload.find({ collection: 'destinations', limit: 6, depth: 1 }),
    payload.find({
      collection: 'tours',
      limit: 6,
      depth: 1,
      where: { status: { equals: 'published' } },
    }),
    payload.find({ collection: 'reviews', limit: 3, depth: 1 }),
  ])

  const destinations = destinationsRes.docs as Destination[]
  const tours = toursRes.docs as Tour[]
  const reviews = reviewsRes.docs as Review[]

  return (
    <div className="site">
      <header className="navbar">
        <a className="brand" href="#">
          <span className="brandDot" />
          Wanderlust
        </a>
        <nav className="navLinks">
          <a href="#destinations">Destinations</a>
          <a href="#tours">Tours</a>
          <a href="#book">Book Now</a>
          <a href="#reviews">Reviews</a>
          <a className="navCta" href={payloadConfig.routes.admin}>
            Admin Panel
          </a>
        </nav>
      </header>

      <main>
        <section className="hero">
          <div className="heroContent">
            <p className="eyebrow">Curated Travel Experiences</p>
            <h1>Discover places worth remembering.</h1>
            <p className="subtitle">
              Handpicked destinations, guided tours, and unforgettable journeys — all managed from
              your Payload CMS backend.
            </p>
            <div className="heroActions">
              <a className="btnPrimary" href="#tours">
                Explore Tours
              </a>
              <a className="btnSecondary" href="#destinations">
                Browse Destinations
              </a>
            </div>
          </div>
        </section>

        <section className="section" id="destinations">
          <div className="sectionHeader">
            <div>
              <p className="eyebrow">Where to go</p>
              <h2>Popular Destinations</h2>
            </div>
            <a className="manageLink" href={`${payloadConfig.routes.admin}/collections/destinations`}>
              Manage in Admin →
            </a>
          </div>

          {destinations.length === 0 ? (
            <div className="emptyState">
              <p>No destinations yet. Add your first destination in the admin panel to see it here.</p>
              <a className="btnPrimary" href={`${payloadConfig.routes.admin}/collections/destinations/create`}>
                Add Destination
              </a>
            </div>
          ) : (
            <div className="grid">
              {destinations.map((dest) => {
                const imgUrl = getMediaUrl(dest.image)
                return (
                  <Link
                    className="card cardLink"
                    href={`/destinations/${dest.slug}`}
                    key={dest.id}
                  >
                    <div className="cardMedia">
                      {imgUrl ? (
                        <img alt={dest.title} src={imgUrl} />
                      ) : (
                        <div className="cardPlaceholder">{dest.country}</div>
                      )}
                      {dest.featured && <span className="badge">Featured</span>}
                    </div>
                    <div className="cardBody">
                      <p className="cardMeta">
                        {dest.country}
                        {dest.region ? ` · ${dest.region}` : ''}
                      </p>
                      <h3>{dest.title}</h3>
                      {dest.summary && <p className="cardText">{dest.summary}</p>}
                      <div className="cardFooter">
                        <span className="cardFootnote">
                          {dest.bestTimeToVisit ? `Best: ${dest.bestTimeToVisit}` : 'Explore'}
                        </span>
                        <span className="cardCtaText">View Tours →</span>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </section>

        <section className="section sectionAlt" id="tours">
          <div className="sectionHeader">
            <div>
              <p className="eyebrow">Guided Packages</p>
              <h2>Featured Tours</h2>
            </div>
            <a className="manageLink" href={`${payloadConfig.routes.admin}/collections/tours`}>
              Manage in Admin →
            </a>
          </div>

          {tours.length === 0 ? (
            <div className="emptyState">
              <p>No published tours yet. Create a tour package in the admin panel.</p>
              <a className="btnPrimary" href={`${payloadConfig.routes.admin}/collections/tours/create`}>
                Add Tour
              </a>
            </div>
          ) : (
            <div className="grid">
              {tours.map((tour) => {
                const imgUrl = getMediaUrl(tour.coverImage)
                return (
                  <Link className="card cardLink" href={`/tours/${tour.slug}`} key={tour.id}>
                    <div className="cardMedia">
                      {imgUrl ? (
                        <img alt={tour.title} src={imgUrl} />
                      ) : (
                        <div className="cardPlaceholder">{tour.duration}</div>
                      )}
                      {tour.featured && <span className="badge">Featured</span>}
                    </div>
                    <div className="cardBody">
                      <p className="cardMeta">
                        {getDestinationTitle(tour.destination)} · {tour.duration}
                      </p>
                      <h3>{tour.title}</h3>
                      {tour.summary && <p className="cardText">{tour.summary}</p>}
                      <div className="cardFooter">
                        <span className="price">{formatPrice(tour.price, tour.currency)}</span>
                        <span className="cardCtaText">View &amp; Book →</span>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </section>

        <section className="section" id="book">
          <div className="sectionHeader">
            <div>
              <p className="eyebrow">Plan Your Journey</p>
              <h2>Book a Tour Package</h2>
            </div>
            <a className="manageLink" href={`${payloadConfig.routes.admin}/collections/bookings`}>
              Manage Bookings in Admin →
            </a>
          </div>
          <BookingForm
            tours={tours.map((t) => ({
              id: String(t.id),
              title: t.title,
              price: t.price,
              currency: t.currency,
            }))}
          />
        </section>

        <section className="section sectionAlt" id="reviews">
          <div className="sectionHeader">
            <div>
              <p className="eyebrow">Traveler Stories</p>
              <h2>Recent Reviews</h2>
            </div>
            <a className="manageLink" href={`${payloadConfig.routes.admin}/collections/reviews`}>
              Manage in Admin →
            </a>
          </div>

          {reviews.length === 0 ? (
            <div className="emptyState">
              <p>No traveler reviews yet. Submit one below or add it in the admin panel.</p>
            </div>
          ) : (
            <div className="grid">
              {reviews.map((review) => (
                <article className="reviewCard" key={review.id}>
                  <p className="stars">{'★'.repeat(Math.min(5, Math.max(1, review.rating)))}</p>
                  <p className="reviewComment">“{review.comment}”</p>
                  <div className="reviewAuthor">
                    <strong>{review.authorName}</strong>
                    <span>
                      {getTourTitle(review.tour)}
                      {review.location ? ` · ${review.location}` : ''}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}

          <ReviewForm tours={tours.map((t) => ({ id: String(t.id), title: t.title }))} />
        </section>
      </main>

      <footer className="footer">
        <p>© {new Date().getFullYear()} Wanderlust Travel. Powered by Payload CMS &amp; Next.js.</p>
        <a href={payloadConfig.routes.admin}>Go to Admin Panel</a>
      </footer>
    </div>
  )
}
