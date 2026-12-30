import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../../components/Button.jsx'
import RatingInput from '../../components/review/RatingInput.jsx'
import FormAlert from '../../components/FormAlert.jsx'
import FormSuccess from '../../components/FormSuccess.jsx'
import Icon from '../../components/Icon.jsx'
import Input from '../../components/Input.jsx'
import usePageTitle from '../../hooks/usePageTitle.js'
import { fetchMyBookingsRequest } from '../../services/booking.service.js'
import { createReviewRequest, fetchMyReviewsRequest } from '../../services/review.service.js'
import { parseApiError } from '../../utils/apiError.js'
import { formatDate } from '../../utils/formatDate.js'
import { formatINR } from '../../utils/formatCurrency.js'
import { validateReviewForm } from '../../utils/reviewValidation.js'

// One completed, not-yet-reviewed booking with its own mini review form.
function ReviewableBookingCard({ booking, onSubmitted }) {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return

    const nextErrors = validateReviewForm({ rating, comment })
    setErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      await createReviewRequest({ bookingId: booking.id, rating, comment: comment.trim() })
      onSubmitted()
    } catch (error) {
      setFormError(parseApiError(error, 'Could not submit your review. Please try again.').message)
    } finally {
      setSubmitting(false)
    }
  }

  const vehicle = booking.vehicle || {}
  return (
    <article className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-bold text-ev-dark">
            {vehicle.brand || 'Vehicle'} {vehicle.model || ''}
          </h3>
          <p className="mt-0.5 text-sm text-ev-muted">
            {vehicle.plateNumber || ''} · Completed {formatDate(booking.createdAt)} · {formatINR(booking.totalAmount)}
          </p>
        </div>
        <Link
          to={`/customer/bookings/${booking.id}`}
          className="text-sm font-semibold text-ev-green hover:text-ev-dark"
        >
          View booking
        </Link>
      </div>

      <FormAlert>{formError}</FormAlert>
      <form noValidate onSubmit={handleSubmit} className="mt-5 space-y-5">
        <div>
          <RatingInput
            label={`Rate the ${vehicle.brand || 'vehicle'} visit`}
            value={rating}
            onChange={setRating}
            disabled={submitting}
          />
          {errors.rating && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
              {errors.rating}
            </p>
          )}
        </div>
        <Input
          label="Comment (optional)"
          name="comment"
          as="textarea"
          rows={3}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder="How was the charging visit?"
          error={errors.comment}
          disabled={submitting}
        />
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Submitting…' : 'Submit review'}
        </Button>
      </form>
    </article>
  )
}

// "/customer/reviews" - review completed bookings and see your past reviews.
export default function CustomerReviews() {
  usePageTitle('Reviews')

  const [bookings, setBookings] = useState([])
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [notice, setNotice] = useState('')

  async function loadAll() {
    setLoading(true)
    setLoadError('')
    try {
      const [bookingList, reviewList] = await Promise.all([
        fetchMyBookingsRequest(),
        fetchMyReviewsRequest(),
      ])
      setBookings(bookingList)
      setReviews(reviewList)
    } catch (error) {
      setLoadError(parseApiError(error, 'Could not load your reviews. Please try again.').message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let cancelled = false

    Promise.all([fetchMyBookingsRequest(), fetchMyReviewsRequest()])
      .then(([bookingList, reviewList]) => {
        if (cancelled) return
        setBookings(bookingList)
        setReviews(reviewList)
      })
      .catch((error) => {
        if (!cancelled) {
          setLoadError(parseApiError(error, 'Could not load your reviews. Please try again.').message)
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  async function handleSubmitted() {
    setNotice('Thank you — your review has been submitted.')
    await loadAll()
  }

  const reviewable = bookings.filter((booking) => booking.status === 'Completed' && !booking.review)

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ev-green">Feedback</p>
        <h1 className="mt-1.5 font-display text-2xl font-bold text-ev-dark sm:text-3xl">Reviews</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ev-muted">
          Rate each completed charging booking once. Your reviews appear here and on the booking itself.
        </p>
      </header>

      <FormSuccess>{notice}</FormSuccess>

      {loading && (
        <p role="status" className="rounded-[2rem] border border-ev-dark/8 bg-white px-6 py-10 text-center text-sm text-ev-muted shadow-soft">
          Loading your reviews…
        </p>
      )}

      {!loading && loadError && (
        <div className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft sm:p-8">
          <FormAlert>{loadError}</FormAlert>
          <div className="mt-5">
            <Button variant="outline" onClick={loadAll}>
              Try again
            </Button>
          </div>
        </div>
      )}

      {!loading && !loadError && (
        <>
          <section aria-labelledby="reviewable-heading" className="space-y-5">
            <h2 id="reviewable-heading" className="font-display text-xl font-bold text-ev-dark">
              Completed bookings awaiting your review
            </h2>
            {reviewable.length === 0 ? (
              <p className="rounded-[2rem] border border-ev-dark/8 bg-white px-6 py-8 text-center text-sm leading-relaxed text-ev-muted shadow-soft">
                Nothing to review yet. After a booking is Completed, it will appear here so you can
                rate it once.
              </p>
            ) : (
              reviewable.map((booking) => (
                <ReviewableBookingCard key={booking.id} booking={booking} onSubmitted={handleSubmitted} />
              ))
            )}
          </section>

          <section aria-labelledby="my-reviews-heading" className="space-y-5">
            <h2 id="my-reviews-heading" className="font-display text-xl font-bold text-ev-dark">
              My reviews
            </h2>
            {reviews.length === 0 ? (
              <p className="rounded-[2rem] border border-ev-dark/8 bg-white px-6 py-8 text-center text-sm leading-relaxed text-ev-muted shadow-soft">
                You have not written any reviews yet.
              </p>
            ) : (
              reviews.map((review) => (
                <article
                  key={review.id}
                  className="rounded-[2rem] border border-ev-dark/8 bg-white p-6 shadow-soft"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-lg font-bold text-ev-dark">
                        {review.booking?.vehicle
                          ? `${review.booking.vehicle.brand} ${review.booking.vehicle.model}`
                          : 'Completed booking'}
                      </h3>
                      <p className="mt-0.5 text-sm text-ev-muted">
                        {review.booking?.vehicle?.plateNumber || ''} · Reviewed on {formatDate(review.createdAt)}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ev-dark">
                      <Icon name="star" className="h-4 w-4 text-amber-500" />
                      {review.rating}/5
                    </span>
                  </div>
                  {review.comment ? (
                    <p className="mt-3 text-sm leading-relaxed text-ev-ink/80">“{review.comment}”</p>
                  ) : (
                    <p className="mt-3 text-sm text-ev-muted">No comment added.</p>
                  )}
                  {review.bookingId && (
                    <p className="mt-3 text-sm">
                      <Link
                        to={`/customer/bookings/${review.bookingId}`}
                        className="font-semibold text-ev-green hover:text-ev-dark"
                      >
                        View booking
                      </Link>
                    </p>
                  )}
                </article>
              ))
            )}
          </section>
        </>
      )}
    </div>
  )
}
