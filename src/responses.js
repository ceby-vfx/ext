export function buildResponse({ ok, message, data, error }) {
  return {
    ok,
    message,
    data,
    error,
  };
}
