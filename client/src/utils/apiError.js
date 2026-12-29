// Turn an Axios error into something easy for forms to show:
// { message, fieldErrors: { email: '...', phone: '...' } }
const NETWORK_MESSAGE = 'Cannot reach the API server. Make sure it is running, then try again.'
const TIMEOUT_MESSAGE = 'The server took too long to respond. Please try again.'

export function parseApiError(error, fallback = 'Something went wrong. Please try again.') {
  const data = error?.response?.data
  const fieldErrors = {}

  // express-validator errors arrive as errors: [{ field, message }]
  if (Array.isArray(data?.errors)) {
    for (const item of data.errors) {
      if (item?.field && item?.message) fieldErrors[item.field] = item.message
    }
  }

  let message = data?.message
  if (!message) {
    if (error?.code === 'ECONNABORTED') message = TIMEOUT_MESSAGE
    else if (!error?.response) message = NETWORK_MESSAGE
    else message = fallback
  }

  return { message, fieldErrors }
}
