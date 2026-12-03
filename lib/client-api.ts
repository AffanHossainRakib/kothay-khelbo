import { ApiRequestError, readContract } from "./errors.ts";

// Browser-side calls go to this app's own /api proxy (app/api/[...path]/route.ts),
// which adds the access token from the httpOnly cookie and forwards to the API.
// Used by TanStack Query hooks and mutations. Returns data plus pagination meta.

const NETWORK_ERROR =
  "Couldn't reach the server. Check your connection and try again.";

// proxy.ts refreshes an expiring token before the call reaches the API, so a
// 401 means the session is really over: log out and come back here after login.
function endSessionOn401(status: number) {
  if (status === 401 && typeof window !== "undefined") {
    const here = window.location.pathname + window.location.search;
    window.location.assign(`/session-expired?next=${encodeURIComponent(here)}`);
  }
}

async function read<T>(res: Response) {
  try {
    return await readContract<T>(res);
  } catch (err) {
    if (err instanceof ApiRequestError) endSessionOn401(err.status);
    throw err;
  }
}

export async function clientFetch<T>(path: string, init?: RequestInit) {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, init);
  } catch {
    throw new ApiRequestError(502, NETWORK_ERROR);
  }
  const body = await read<T>(res);
  return { data: body.data, meta: body.meta };
}

// fetch() can't report upload progress, so file uploads use XMLHttpRequest.
// `onProgress` gets 0–100. Resolves with `data`, rejects with ApiRequestError.
export function uploadWithProgress<T>(
  path: string,
  form: FormData,
  onProgress: (percent: number) => void,
  method = "PATCH",
) {
  return new Promise<T>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, `/api${path}`);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable)
        onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onerror = () => reject(new ApiRequestError(502, NETWORK_ERROR));
    xhr.onload = () => {
      const res = new Response(xhr.responseText, {
        status: xhr.status,
        headers: { "content-type": "application/json" },
      });
      read<T>(res).then((body) => resolve(body.data), reject);
    };
    xhr.send(form);
  });
}
