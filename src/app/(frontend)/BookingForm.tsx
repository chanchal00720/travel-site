'use client'

import React, { useMemo, useState } from 'react'

export type BookingTourOption = {
  id: string
  title: string
  price: number
  currency?: string | null
}

function formatPrice(price: number, currency?: string | null): string {
  const symbol = currency === 'INR' ? '₹' : currency === 'EUR' ? '€' : '$'
  return `${symbol}${price.toLocaleString()}`
}

export function BookingForm({
  tours,
  defaultTourId,
}: {
  tours: BookingTourOption[]
  defaultTourId?: string
}) {
  const [customerName, setCustomerName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [tour, setTour] = useState(defaultTourId ?? tours[0]?.id ?? '')
  const [travelDate, setTravelDate] = useState('')
  const [guests, setGuests] = useState(2)
  const [notes, setNotes] = useState('')
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  const selectedTour = useMemo(
    () => tours.find((t) => t.id === tour) ?? tours[0],
    [tour, tours],
  )
  const totalPrice = selectedTour ? selectedTour.price * Math.max(1, guests) : 0

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!tour) {
      setStatus('error')
      setMessage('Please select a tour package first.')
      return
    }

    setStatus('submitting')
    setMessage('')

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          email,
          phone: phone || undefined,
          tour,
          travelDate,
          guests: Number(guests),
          totalPrice,
          notes: notes || undefined,
        }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => null)
        throw new Error(data?.errors?.[0]?.message || 'Could not submit booking.')
      }

      setStatus('success')
      setMessage(
        'Booking request received! Our team will contact you shortly. You can view it in Payload Admin under Bookings.',
      )
      setCustomerName('')
      setEmail('')
      setPhone('')
      setTravelDate('')
      setGuests(2)
      setNotes('')
    } catch (err) {
      setStatus('error')
      setMessage(err instanceof Error ? err.message : 'Something went wrong.')
    }
  }

  return (
    <div className="formCard">
      <h3>Book Your Trip</h3>
      <p className="formSubtitle">
        Reserve your spot in seconds — bookings are saved directly to Payload Admin under{' '}
        <strong>Bookings</strong>.
      </p>

      <form className="reviewForm" onSubmit={handleSubmit}>
        <div className="formRow">
          <label>
            Full Name *
            <input
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Priya Verma"
              required
              type="text"
              value={customerName}
            />
          </label>
          <label>
            Email *
            <input
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. priya@example.com"
              required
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
            Tour Package *
            <select onChange={(e) => setTour(e.target.value)} required value={tour}>
              {tours.length === 0 ? (
                <option value="">No tours available yet</option>
              ) : (
                tours.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} ({formatPrice(t.price, t.currency)})
                  </option>
                ))
              )}
            </select>
          </label>
        </div>

        <div className="formRow">
          <label>
            Travel Date *
            <input
              onChange={(e) => setTravelDate(e.target.value)}
              required
              type="date"
              value={travelDate}
            />
          </label>
          <label>
            Guests *
            <input
              min={1}
              onChange={(e) => setGuests(Math.max(1, Number(e.target.value)))}
              required
              type="number"
              value={guests}
            />
          </label>
        </div>

        <label>
          Special Requests / Notes
          <textarea
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Hotel preference, pickup details, dietary needs..."
            rows={3}
            value={notes}
          />
        </label>

        {selectedTour && (
          <div className="estimateBar">
            <span>Estimated Total ({guests} guest{guests > 1 ? 's' : ''})</span>
            <strong>{formatPrice(totalPrice, selectedTour.currency)}</strong>
          </div>
        )}

        {message && (
          <p className={status === 'success' ? 'formSuccess' : 'formError'}>{message}</p>
        )}

        <button className="btnPrimary" disabled={status === 'submitting'} type="submit">
          {status === 'submitting' ? 'Submitting...' : 'Request Booking'}
        </button>
      </form>
    </div>
  )
}
