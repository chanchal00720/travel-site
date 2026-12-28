import 'dotenv/config'
import { getPayload } from 'payload'
import config from './payload.config'

const destinations = [
  {
    title: 'Goa',
    slug: 'goa',
    country: 'India',
    region: 'West India',
    summary: 'Golden beaches, vibrant nightlife, Portuguese heritage, and relaxed coastal vibes.',
    bestTimeToVisit: 'November to February',
    featured: true,
  },
  {
    title: 'Bali',
    slug: 'bali',
    country: 'Indonesia',
    region: 'Southeast Asia',
    summary: 'Lush rice terraces, serene temples, turquoise beaches, and world-class hospitality.',
    bestTimeToVisit: 'April to October',
    featured: true,
  },
  {
    title: 'Swiss Alps',
    slug: 'swiss-alps',
    country: 'Switzerland',
    region: 'Europe',
    summary: 'Snow-capped peaks, scenic train journeys, crystal-clear lakes, and alpine villages.',
    bestTimeToVisit: 'June to September',
    featured: true,
  },
]

const tours = [
  {
    title: 'Goa Beach Escape',
    slug: 'goa-beach-escape',
    destinationSlug: 'goa',
    duration: '4 Days / 3 Nights',
    price: 14999,
    currency: 'INR' as const,
    maxGroupSize: 12,
    summary: 'Relax at North & South Goa beaches, explore Old Goa churches, and enjoy a sunset cruise.',
    highlights: [
      { item: 'Beachfront resort stay with breakfast' },
      { item: 'North & South Goa guided sightseeing' },
      { item: 'Mandovi River sunset cruise' },
    ],
    featured: true,
    status: 'published' as const,
  },
  {
    title: 'Bali Tropical Getaway',
    slug: 'bali-tropical-getaway',
    destinationSlug: 'bali',
    duration: '6 Days / 5 Nights',
    price: 899,
    currency: 'USD' as const,
    maxGroupSize: 10,
    summary: 'Experience Ubud rice terraces, Uluwatu Temple sunset, and Nusa Penida island hopping.',
    highlights: [
      { item: 'Ubud cultural & rice terrace tour' },
      { item: 'Nusa Penida day trip with snorkeling' },
      { item: 'Airport transfers & private driver' },
    ],
    featured: true,
    status: 'published' as const,
  },
  {
    title: 'Swiss Alps Scenic Adventure',
    slug: 'swiss-alps-scenic-adventure',
    destinationSlug: 'swiss-alps',
    duration: '7 Days / 6 Nights',
    price: 1899,
    currency: 'EUR' as const,
    maxGroupSize: 8,
    summary: 'Journey through Interlaken, Jungfraujoch, and Lucerne with panoramic Swiss rail passes.',
    highlights: [
      { item: 'Jungfraujoch — Top of Europe excursion' },
      { item: 'Lake Lucerne scenic boat cruise' },
      { item: '4-star alpine hotel accommodation' },
    ],
    featured: true,
    status: 'published' as const,
  },
]

async function seed() {
  const payload = await getPayload({ config })
  const destMap = new Map<string, string | number>()

  for (const dest of destinations) {
    const existing = await payload.find({
      collection: 'destinations',
      where: { slug: { equals: dest.slug } },
      limit: 1,
    })

    if (existing.docs.length > 0) {
      destMap.set(dest.slug, existing.docs[0].id)
      console.log(`Destination already exists: ${dest.title}`)
    } else {
      const created = await payload.create({
        collection: 'destinations',
        data: dest,
      })
      destMap.set(dest.slug, created.id)
      console.log(`Created destination: ${dest.title}`)
    }
  }

  for (const tour of tours) {
    const existing = await payload.find({
      collection: 'tours',
      where: { slug: { equals: tour.slug } },
      limit: 1,
    })

    if (existing.docs.length > 0) {
      console.log(`Tour already exists: ${tour.title}`)
      continue
    }

    const destinationId = destMap.get(tour.destinationSlug)
    if (!destinationId) continue

    const { destinationSlug: _, ...tourData } = tour
    await payload.create({
      collection: 'tours',
      data: {
        ...tourData,
        destination: destinationId as string,
      },
    })
    console.log(`Created tour: ${tour.title}`)
  }

  console.log('Seed complete!')
  process.exit(0)
}

seed().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
