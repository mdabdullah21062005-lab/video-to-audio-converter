import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile } from '@ffmpeg/util';

let ffmpeg: FFmpeg | null = null;
let ffmpegLoadingPromise: Promise<void> | null = null;

const initializeFFmpeg = async (): Promise<void> => {
  if (ffmpeg) {
    return; // FFmpeg already initialized
  }
  if (ffmpegLoadingPromise) {
    return ffmpegLoadingPromise; // FFmpeg is currently initializing
  }

  ffmpegLoadingPromise = (async () => {
    ffmpeg = new FFmpeg();
    ffmpeg.on('log', ({ message }) => {
      console.log(`[FFmpeg]: ${message}`);
    });
    ffmpeg.on('progress', ({ progress, time }) => {
      // You can expose this progress to the UI if needed
      console.log(`[FFmpeg Progress]: ${progress * 100}% (Time: ${time})`);
    });

    const coreURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/ffmpeg-core.js';
    const wasmURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/ffmpeg-core.wasm';
    const workerURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/ffmpeg-core.worker.js';

    console.log('Loading FFmpeg core...');
    await ffmpeg.load({ coreURL, wasmURL, workerURL });
    console.log('FFmpeg core loaded.');
  })();

  return ffmpegLoadingPromise;
};

/**
 * Converts a video File object into an audio Blob (MP3 format).
 * @param videoFile The video File object to convert.
 * @returns A Promise that resolves with an AudioBuffer or null if conversion fails.
 */
export const convertVideoToAudio = async (videoFile: File): Promise<Blob | null> => {
  if (!ffmpeg) {
    await initializeFFmpeg();
  }
  if (!ffmpeg) {
    console.error('FFmpeg failed to initialize.');
    throw new Error('FFmpeg not initialized.');
  }

  const inputFileName = videoFile.name;
  const outputFileName = `output-${Date.now()}.mp3`;

  try {
    // Write the video file to FFmpeg's virtual file system
    console.log(`Writing ${inputFileName} to FFmpeg filesystem...`);
    await ffmpeg.writeFile(inputFileName, await fetchFile(videoFile));
    console.log(`${inputFileName} written.`);

    // Execute the FFmpeg command to extract audio as MP3
    // -i: input file
    // -vn: disable video recording
    // -acodec libmp3lame: use MP3 audio codec
    // -q:a 2: VBR quality (2 is high quality, 0 is best, 9 is worst)
    console.log(`Converting video to audio (${outputFileName})...`);
    await ffmpeg.exec(['-i', inputFileName, '-vn', '-acodec', 'libmp3lame', '-q:a', '2', outputFileName]);
    console.log('Conversion complete.');

    // Read the output audio file from FFmpeg's virtual file system
    const data = await ffmpeg.readFile(outputFileName);

    // Create a Blob from the output data
    const audioBlob = new Blob([(data as Uint8Array).buffer], { type: 'audio/mp3' });
    console.log('Audio Blob created.');

    return audioBlob;
  } catch (error) {
    console.error('Error during video to audio conversion:', error);
    return null;
  } finally {
    // Clean up temporary files in FFmpeg's virtual file system
    if (ffmpeg) {
      try {
        await ffmpeg.rm(inputFileName);
        await ffmpeg.rm(outputFileName);
      } catch (cleanupError) {
        console.warn('Error cleaning up FFmpeg files:', cleanupError);
      }
    }
  }
};
