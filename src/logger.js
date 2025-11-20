export function logAction(action, params, result) {
  const entry = {
    action,
    params,
    ok: result.ok,
    message: result.message,
    timestamp: new Date().toISOString(),
  };

  if (result.error) {
    entry.error = result.error.toString();
  }

  if (result.data !== undefined) {
    entry.data = result.data;
  }

  console.log(JSON.stringify(entry));
}
