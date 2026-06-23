import type { HikvisionDevice } from '../hikvision/types';

export interface Zone {
  id: string;
  name: string;
  device: HikvisionDevice;
  channelId: number;
  regionId?: number;
  eventTypes: string[];
}

export interface RecordingCamera {
  id: string;
  name: string;
  device: HikvisionDevice;
  channelId: number;
  rtspPort: number;
  rtspPath: string;
}

export interface Partition {
  id: string;
  name: string;
  zone: Zone;
  camera: RecordingCamera;
  recordingDurationSeconds: number;
  outputDirectory: string;
  isEnabled: boolean;
}
