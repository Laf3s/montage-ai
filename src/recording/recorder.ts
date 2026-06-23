import ffmpeg from 'fluent-ffmpeg';
import { mkdirSync } from 'fs';
import { dirname } from 'path';

export class Recorder {
  record(
    rtspUrl: string,
    outputPath: string,
    durationSeconds: number,
    onDone: () => void
  ): void {
    mkdirSync(dirname(outputPath), { recursive: true });

    ffmpeg(rtspUrl)
      .inputOptions('-rtsp_transport tcp')
      .duration(durationSeconds)
      .videoCodec('copy')
      .audioCodec('aac')
      .output(outputPath)
      .on('end', onDone)
      .on('error', (err: Error) => {
        console.error(`[Recorder] Failed: ${err.message}`);
        onDone();
      })
      .run();
  }
}
