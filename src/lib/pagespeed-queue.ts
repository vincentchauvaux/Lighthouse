type Task<T> = () => Promise<T>;

class PagespeedQueue {
  private running = 0;
  private readonly queue: Array<() => void> = [];
  private readonly maxConcurrent = 2;

  run<T>(task: Task<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const execute = async () => {
        this.running++;
        try {
          resolve(await task());
        } catch (error) {
          reject(error);
        } finally {
          this.running--;
          this.pump();
        }
      };

      this.queue.push(execute);
      this.pump();
    });
  }

  private pump() {
    while (this.running < this.maxConcurrent && this.queue.length > 0) {
      const next = this.queue.shift();
      next?.();
    }
  }
}

export const pagespeedQueue = new PagespeedQueue();

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function fetchWithRetry(
  url: string,
  maxRetries = 3,
): Promise<Response> {
  let lastResponse: Response | undefined;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    lastResponse = await fetch(url);

    if (lastResponse.ok) return lastResponse;

    if (lastResponse.status === 429) {
      const retryAfter = Number.parseInt(
        lastResponse.headers.get("Retry-After") ?? "60",
        10,
      );
      await sleep(retryAfter * 1000);
      continue;
    }

    if (lastResponse.status === 500 && attempt < maxRetries - 1) {
      await sleep(30_000);
      continue;
    }

    return lastResponse;
  }

  return lastResponse!;
}
