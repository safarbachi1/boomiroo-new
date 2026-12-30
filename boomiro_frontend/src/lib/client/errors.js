import toast from 'react-hot-toast';

export function showServerError(err, defaultMessage = 'مشکلی در ارتباط با سرور پیش آمده.') {
  let message = defaultMessage;

  // Try to get the message from err.response.data.message
  if (err?.response?.data?.message) {
    message = err.response.data.message;
  }
  // If there is an errors object (like validation errors)
  else if (err?.response?.data?.errors) {
    const errors = err.response.data.errors;
    const firstKey = Object.keys(errors)[0];
    const firstMessage = errors[firstKey];
    message = Array.isArray(firstMessage) ? firstMessage[0] : firstMessage;
  }
  // If err.message exists (like network errors or Axios errors)
  else if (err?.message) {
    message = err.message;
  }

  // Show the toast
  toast.error(message);

  // Also return it if needed
  return message;
}
