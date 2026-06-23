export interface HikvisionDevice {
  id: string;
  name: string;
  host: string;
  port: number;
  username: string;
  password: string;
}

export interface AlarmEvent {
  ipAddress: string;
  channelId: number;
  eventType: string;
  eventState: 'active' | 'inactive';
  regionId?: number;
  dateTime: string;
}
