import type { Partition } from './types';
import type { AlarmEvent } from '../hikvision/types';

export class PartitionManager {
  private readonly partitions = new Map<string, Partition>();

  add(partition: Partition): void {
    this.partitions.set(partition.id, partition);
  }

  remove(id: string): void {
    this.partitions.delete(id);
  }

  get(id: string): Partition | undefined {
    return this.partitions.get(id);
  }

  getAll(): Partition[] {
    return Array.from(this.partitions.values());
  }

  findMatches(event: AlarmEvent, deviceHost: string): Partition[] {
    return this.getAll().filter((p) => {
      if (!p.isEnabled) return false;
      const z = p.zone;
      if (z.device.host !== deviceHost) return false;
      if (z.channelId !== event.channelId) return false;
      if (!z.eventTypes.includes(event.eventType)) return false;
      if (
        z.regionId !== undefined &&
        event.regionId !== undefined &&
        z.regionId !== event.regionId
      ) {
        return false;
      }
      return true;
    });
  }
}
