import { client } from "./redis";

interface IVerification {
  success: boolean;
  retryAfter?: number;
}

class FixedWindowRL {
  private recli: typeof client;

  constructor(private window_sec = 10, private window_size = 5) {
    this.window_sec = window_sec;
    this.window_size = window_size;
    this.recli = client;
  }

  private async addRequest(key: string) {
    const incrementByOne = await this.recli.incr(key);
    if(incrementByOne == 1) {
      await this.recli.expire(key, this.window_sec)
    }

    return incrementByOne;
  }

  public async countRequest(key: string):Promise<number> {
    const len = parseInt(await this.recli.get(key) ?? "0");
    return len;
  }

  public async rateLimit(key: string): Promise<IVerification> {
    const currentCount = await this.addRequest(key);

    if(currentCount >= this.window_size) {
      const ttl = await this.recli.ttl(key);
      return { success: false, retryAfter: ttl};
    }

    return { success: true, retryAfter: 0 }
  }
}

export default FixedWindowRL;