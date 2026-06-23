import { AlarmStream } from '../hikvision/alarm-stream';
import { Recorder } from '../recording/recorder';
import type { HikvisionDevice, AlarmEvent } from '../hikvision/types';
import type { PartitionManager } from './manager';
import type { Partition } from './types';

export class AlarmTrigger {
  private readonly manager: PartitionManager;
  private readonly streams = new Map<string, AlarmStream>();
  private readonly activeRecordings = new Set<string>();

  constructor(manager: PartitionManager) {
    this.manager = manager;
  }

  start(): void {
    for (const device of this.collectDevices()) {
      this.subscribeToDevice(device);
    }
  }

  stop(): void {
    for (const stream of this.streams.values()) {
      stream.stop();
    }
    this.streams.clear();
  }

  private collectDevices(): HikvisionDevice[] {
    const seen = new Map<string, HikvisionDevice>();
    for (const partition of this.manager.getAll()) {
      const { device } = partition.zone;
      if (!seen.has(device.host)) seen.set(device.host, device);
    }
    return Array.from(seen.values());
  }

  private subscribeToDevice(device: HikvisionDevice): void {
    const stream = new AlarmStream(device);

    stream.on('alarm', (event: AlarmEvent) => {
      if (event.eventState !== 'active') return;
      for (const partition of this.manager.findMatches(event, device.host)) {
        this.triggerRecording(partition);
      }
    });

    stream.on('error', (err: Error) => {
      console.error(`[AlarmTrigger] ${device.host}: ${err.message}`);
    });

    stream.start();
    this.streams.set(device.host, stream);
  }

  private triggerRecording(partition: Partition): void {
    if (this.activeRecordings.has(partition.id)) return;

    this.activeRecordings.add(partition.id);
    const { camera, recordingDurationSeconds, outputDirectory } = partition;
    const ts = new Date().toISOString().replace(/[:.]/g, '-');
    const outputPath = `${outputDirectory}/${partition.id}_${ts}.mp4`;
    const rtspUrl = `rtsp://${camera.device.username}:${camera.device.password}@${camera.device.host}:${camera.rtspPort}${camera.rtspPath}`;

    new Recorder().record(rtspUrl, outputPath, recordingDurationSeconds, () => {
      this.activeRecordings.delete(partition.id);
    });
  }
}
