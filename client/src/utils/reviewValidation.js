// Browser-side checks for the review form.
// The server re-validates ownership, Completed status and one-review-per-booking.
export function validateReviewForm(values) {
  const errors = {}
  const rating = Number(values.rating)

  if (!values.rating) {
    errors.rating = 'Choose a star rating.'
  } else if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.rating = 'Rating must be between 1 and 5 stars.'
  }

  const comment = (values.comment || '').trim()
  if (comment.length > 500) errors.comment = 'Comment must be 500 characters or fewer.'

  return errors
}
