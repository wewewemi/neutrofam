// Browser adapter for the routes already shipped with this project.
// Configure a trusted API origin only after verifying the transport contract.
const base = (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/+$/, "");

export function apiFetch(path: `/api/${string}`, init: RequestInit = {}) {
  const timeout = AbortSignal.timeout(20000);
  const signal = init.signal ? AbortSignal.any([init.signal, timeout]) : timeout;
  return fetch(base + path, { ...init, signal });
}
