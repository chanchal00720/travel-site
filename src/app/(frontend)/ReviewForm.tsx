'use client'

import React, { useState } from 'react'

type TourOption = {
  id: string
  title: string
}

export function ReviewForm({ tours }: { tours: TourOption[] }) {
  const [authorName, setAuthorName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [location, setLocation] = useState('')
  const [tripDate, setTripDate] = useState('')
  const [tour, setTour] = useState(tours[0]?.id ?? '')
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!tour) {
      setStatus('error')
      setMessage('Please create a tour in the admin panel first before submitting a review.')
      return
    }

    setStatus('submitting')
    setMessage('')

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorName,
          email: email || undefined,
          phone: phone || undefined,
          location: location || undefined,
          tripDate: tripDate || undefined,
          tour,
          rating: Number(rating),
          comment,
        }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => null)
        throw new Error(data?.errors?.[0]?.message || 'Could not submit review.')
      }

      setStatus('success')
      setMessage('Thank you! Your review has been submitted and saved to Payload.')
      setAuthorName('')
      setEmail('')
      setPhone('')
      setLocation('')
      setTripDate('')
      setRating(5)
      setComment('')
    } catch (err) {
      setStatus('error')
      setMessage(err instanceof Error ? err.message : 'Something went wrong.')
    }
  }

  return (
    <div className="formCard">
      <h3>Leave a Review</h3>
      <p className="formSubtitle">
        Share your experience and details — submissions appear in Payload Admin under{' '}
        <strong>Reviews</strong>.
      </p>

      <form className="reviewForm" onSubmit={handleSubmit}>
        <div className="formRow">
          <label>
            Full Name *
            <input
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="e.g. Rahul Sharma"
              required
              type="text"
              value={authorName}
            />
          </label>
          <label>
            Email
            <input
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. rahul@example.com"
              type="email"
              value={email}
            />
          </label>
        </div>

        <div className="formRow">
          <label>
            Phone
            <input
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. +91 98765 43210"
              type="tel"
              value={phone}
            />
          </label>
          <label>
            Location
            <input
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Mumbai, India"
              type="text"
              value={location}
            />
          </label>
        </div>

        <div className="formRow">
          <label>
            Tour *
            <select onChange={(e) => setTour(e.target.value)} required value={tour}>
              {tours.length === 0 ? (
                <option value="">No tours available yet</option>
              ) : (
                tours.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))
              )}
            </select>
          </label>
          <label>
            Rating *
            <select
              onChange={(e) => setRating(Number(e.target.value))}
              required
              value={rating}
            >
              <option value={5}>5 Stars — Excellent</option>
              <option value={4}>4 Stars — Good</option>
              <option value={3}>3 Stars — Average</option>
              <option value={2}>2 Stars — Below Average</option>
              <option value={1}>1 Star — Poor</option>
            </select>
          </label>
        </div>

        <label>
          Trip Date
          <input
            onChange={(e) => setTripDate(e.target.value)}
            type="date"
            value={tripDate}
          />
        </label>

        <label>
          Your Review *
          <textarea
            onChange={(e) => setComment(e.target.value)}
            placeholder="Tell us about your trip..."
            required
            rows={4}
            value={comment}
          />
        </label>

        {message && (
          <p className={status === 'success' ? 'formSuccess' : 'formError'}>{message}</p>
        )}

        <button className="btnPrimary" disabled={status === 'submitting'} type="submit">
          {status === 'submitting' ? 'Submitting...' : 'Submit Review'}
        </button>
      </form>
    </div>
  )
}
