/**
 * Fetch a whole file, trying again if the connection drops part-way. That is normal on
 * mobile data, and Chrome can also fail a read that joins a preload still in progress.
 */
export async function grab(url: string, signal?: AbortSignal): Promise<Blob> {
  for (let go = 0; ; go++) {
    try {
      const res = await fetch(url, { signal });
      if (!res.ok) throw new Error(`${res.status} ${url}`);
      return await res.blob();
    } catch (err) {
      if (signal?.aborted || go === 3) throw err;
      await new Promise((r) => setTimeout(r, [150, 900, 3000][go]));
    }
  }
}
