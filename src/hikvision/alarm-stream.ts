import { EventEmitter } from 'events';
import http from 'http';
import type { IncomingMessage } from 'http';
import { XMLParser } from 'fast-xml-parser';
import { parseDigestParams, buildDigestHeader } from './digest-auth';
import type { HikvisionDevice, AlarmEvent } from './types';

const ALERT_PATH = '/ISAPI/Event/notification/alertStream';
const XML_START = '<EventNotificationAlert';
const XML_END = '</EventNotificationAlert>';

interface ParsedAlert {
  EventNotificationAlert?: {
    ipAddress?: string;
    channelID?: number;
    eventType?: string;
    eventState?: string;
    regionID?: number;
    dateTime?: string;
    DetectionRegionList?: {
      DetectionRegionEntry?:
        | Array<{ regionID?: number }>
        | { regionID?: number };
    };
  };
}

const xmlParser = new XMLParser({ ignoreAttributes: false });

function parseXml(xml: string): AlarmEvent | null {
  const parsed = xmlParser.parse(xml) as ParsedAlert;
  const alert = parsed.EventNotificationAlert;
  if (!alert) return null;

  let regionId: number | undefined = alert.regionID;
  const entries = alert.DetectionRegionList?.DetectionRegionEntry;
  if (Array.isArray(entries)) {
    regionId = entries[0]?.regionID ?? regionId;
  } else if (entries) {
    regionId = entries.regionID ?? regionId;
  }

  return {
    ipAddress: alert.ipAddress ?? '',
    channelId: alert.channelID ?? 1,
    eventType: alert.eventType ?? '',
    eventState: alert.eventState === 'active' ? 'active' : 'inactive',
    regionId,
    dateTime: alert.dateTime ?? new Date().toISOString(),
  };
}

export class AlarmStream extends EventEmitter {
  private readonly device: HikvisionDevice;
  private req: http.ClientRequest | null = null;

  constructor(device: HikvisionDevice) {
    super();
    this.device = device;
  }

  start(): void {
    const { username, password } = this.device;
    const basic = `Basic ${Buffer.from(`${username}:${password}`).toString('base64')}`;
    this.openStream(basic, (status, wwwAuth) => {
      if (status === 401 && wwwAuth) {
        const params = parseDigestParams(wwwAuth);
        const digest = buildDigestHeader('GET', ALERT_PATH, username, password, params);
        this.openStream(digest, (s) => {
          this.emit('error', new Error(`Authentication failed (${s})`));
        });
      } else {
        this.emit('error', new Error(`Connection failed with status ${status}`));
      }
    });
  }

  stop(): void {
    this.req?.destroy();
    this.req = null;
  }

  private openStream(
    authHeader: string,
    onNon200: (status: number, wwwAuth: string) => void
  ): void {
    const { host, port } = this.device;
    const options: http.RequestOptions = {
      host,
      port,
      path: ALERT_PATH,
      method: 'GET',
      headers: { Authorization: authHeader },
    };

    this.req = http.request(options, (res: IncomingMessage) => {
      const status = res.statusCode ?? 0;

      if (status !== 200) {
        const wwwAuth = (res.headers['www-authenticate'] as string | undefined) ?? '';
        res.resume();
        onNon200(status, wwwAuth);
        return;
      }

      let buffer = '';
      res.setEncoding('utf8');

      res.on('data', (chunk: string) => {
        buffer += chunk;
        let start: number;
        while ((start = buffer.indexOf(XML_START)) !== -1) {
          const end = buffer.indexOf(XML_END, start);
          if (end === -1) break;
          const xml = buffer.slice(start, end + XML_END.length);
          buffer = buffer.slice(end + XML_END.length);
          const event = parseXml(xml);
          if (event) this.emit('alarm', event);
        }
      });

      res.on('error', (err: Error) => this.emit('error', err));
      res.on('end', () => this.emit('end'));
    });

    this.req.on('error', (err: Error) => this.emit('error', err));
    this.req.end();
  }
}
