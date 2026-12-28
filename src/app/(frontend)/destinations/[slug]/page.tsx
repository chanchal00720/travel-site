import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import React from 'react'

import config from '@/payload.config'
import type { Destination, Media, Tour } from '@/payload-types'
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

export default async function DestinationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const payloadConfig = await config
  const payload = await getPayload({ config: payloadConfig })

  const destRes = await payload.find({
    collection: 'destinations',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
  })

  const dest = destRes.docs[0] as Destination | undefined
  if (!dest) notFound()

  const toursRes = await payload.find({
    collection: 'tours',
    where: {
      destination: { equals: dest.id },
      status: { equals: 'published' },
    },
    depth: 1,
  })

  const tours = toursRes.docs as Tour[]
  const imgUrl = getMediaUrl(dest.image)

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
          <Link href="/#book">Book Now</Link>
          <Link className="navCta" href={payloadConfig.routes.admin}>
            Admin Panel
          </Link>
        </nav>
      </header>

      <main>
        <section className="detailHero">
          <div className="detailHeroInner">
            <Link className="backLink" href="/#destinations">
              ← Back to Destinations
            </Link>
            <p className="eyebrow">
              {dest.country}
              {dest.region ? ` · ${dest.region}` : ''}
            </p>
            <h1>{dest.title}</h1>
            {dest.summary && <p className="subtitle">{dest.summary}</p>}
            {dest.bestTimeToVisit && (
              <div className="detailMeta">
                <span className="pill">Best time: {dest.bestTimeToVisit}</span>
              </div>
            )}
          </div>
        </section>

        <section className="section">
          {imgUrl && (
            <div className="detailCover">
              <img alt={dest.title} src={imgUrl} />
            </div>
          )}

          <div className="sectionHeader">
            <div>
              <p className="eyebrow">Available Packages</p>
              <h2>Tours in {dest.title}</h2>
            </div>
            <Link className="manageLink" href="/#tours">
              View All Tours →
            </Link>
          </div>

          {tours.length === 0 ? (
            <div className="emptyState">
              <p>No published tours for {dest.title} yet.</p>
              <a
                className="btnPrimary"
                href={`${payloadConfig.routes.admin}/collections/tours/create`}
              >
                Add Tour
              </a>
            </div>
          ) : (
            <div className="grid">
              {tours.map((tour) => {
                const cover = getMediaUrl(tour.coverImage)
                return (
                  <Link className="card cardLink" href={`/tours/${tour.slug}`} key={tour.id}>
                    <div className="cardMedia">
                      {cover ? (
                        <img alt={tour.title} src={cover} />
                      ) : (
                        <div className="cardPlaceholder">{tour.duration}</div>
                      )}
                      {tour.featured && <span className="badge">Featured</span>}
                    </div>
                    <div className="cardBody">
                      <p className="cardMeta">{tour.duration}</p>
                      <h3>{tour.title}</h3>
                      {tour.summary && <p className="cardText">{tour.summary}</p>}
                      <div className="cardFooter">
                        <span className="price">{formatPrice(tour.price, tour.currency)}</span>
                        <span className="cardCtaText">View Details →</span>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </section>
      </main>

      <footer className="footer">
        <p>© {new Date().getFullYear()} Wanderlust Travel. Powered by Payload CMS &amp; Next.js.</p>
        <a href={payloadConfig.routes.admin}>Go to Admin Panel</a>
      </footer>
    </div>
  )
}
