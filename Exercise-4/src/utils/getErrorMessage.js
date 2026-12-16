export function getErrorMessage(error, fallback = "Something went wrong") {
  const data = error?.response?.data;

  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return data.errors
      .map((err) => (typeof err === "string" ? err : err.message || err.msg))
      .filter(Boolean)
      .join(" | ");
  }

  if (data?.errors && typeof data.errors === "object") {
    const messages = Object.values(data.errors)
      .map((err) => (typeof err === "string" ? err : err.message))
      .filter(Boolean);
    if (messages.length > 0) {
      return messages.join(" | ");
    }
  }

  return data?.message || data?.error || error?.message || fallback;
}