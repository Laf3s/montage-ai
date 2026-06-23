import axios from 'axios';
import { parseDigestParams, buildDigestHeader } from './digest-auth';
import type { HikvisionDevice } from './types';

export class HikvisionClient {
  private readonly device: HikvisionDevice;
  private readonly baseUrl: string;

  constructor(device: HikvisionDevice) {
    this.device = device;
    this.baseUrl = `http://${device.host}:${device.port}`;
  }

  async get<T>(path: string): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    try {
      const response = await axios.get<T>(url, {
        auth: { username: this.device.username, password: this.device.password },
      });
      return response.data;
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        const wwwAuth = (err.response.headers['www-authenticate'] as string) ?? '';
        const params = parseDigestParams(wwwAuth);
        const authHeader = buildDigestHeader(
          'GET',
          path,
          this.device.username,
          this.device.password,
          params
        );
        const retried = await axios.get<T>(url, {
          headers: { Authorization: authHeader },
        });
        return retried.data;
      }
      throw err;
    }
  }

  rtspUrl(rtspPort: number, rtspPath: string): string {
    const { username, password, host } = this.device;
    return `rtsp://${username}:${password}@${host}:${rtspPort}${rtspPath}`;
  }
}
