import ffmpeg from 'fluent-ffmpeg';
import { promises as fs } from 'fs';
import path from 'path';

// Convert video to audio format compatible with Whisper
export async function convertVideoToAudio(
  inputPath: string, 
  outputPath?: string
): Promise<string> {
  return new Promise((resolve, reject) => {
    const outputFile = outputPath || inputPath.replace(/\.[^/.]+$/, '.wav');
    
    ffmpeg(inputPath)
      .toFormat('wav')
      .audioCodec('pcm_s16le')
      .audioChannels(1)
      .audioFrequency(16000)
      .on('end', () => {
        console.log(`Video converted to audio: ${outputFile}`);
        resolve(outputFile);
      })
      .on('error', (err) => {
        console.error('FFmpeg error:', err);
        reject(err);
      })
      .save(outputFile);
  });
}

// Extract audio from video buffer
export async function extractAudioFromVideoBuffer(
  videoBuffer: Buffer,
  sessionId: string,
  originalFilename: string
): Promise<{ audioPath: string; audioBuffer: Buffer }> {
  const tempDir = path.join(process.cwd(), '.files', sessionId, 'temp');
  await fs.mkdir(tempDir, { recursive: true });
  
  const videoPath = path.join(tempDir, `video_${Date.now()}.mp4`);
  const audioPath = path.join(tempDir, `audio_${Date.now()}.wav`);
  
  try {
    // Write video buffer to temp file
    await fs.writeFile(videoPath, videoBuffer);
    
    // Convert to audio
    await convertVideoToAudio(videoPath, audioPath);
    
    // Read audio buffer
    const audioBuffer = await fs.readFile(audioPath);
    
    // Clean up video file
    await fs.unlink(videoPath);
    
    return { audioPath, audioBuffer };
  } catch (error) {
    console.error('Error extracting audio:', error);
    // Clean up files on error
    try {
      await fs.unlink(videoPath);
      await fs.unlink(audioPath);
    } catch (cleanupError) {
      console.error('Error cleaning up files:', cleanupError);
    }
    throw error;
  }
}

// Get audio duration
export async function getAudioDuration(filePath: string): Promise<number> {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(filePath, (err, metadata) => {
      if (err) {
        reject(err);
      } else {
        const duration = metadata.format.duration || 0;
        resolve(duration);
      }
    });
  });
}

// Convert audio to Whisper-compatible format
export async function prepareAudioForWhisper(inputPath: string): Promise<string> {
  const outputPath = inputPath.replace(/\.[^/.]+$/, '_whisper.wav');
  
  return new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .toFormat('wav')
      .audioCodec('pcm_s16le')
      .audioChannels(1)
      .audioFrequency(16000)
      .audioBitrate('256k')
      .on('end', () => {
        console.log(`Audio prepared for Whisper: ${outputPath}`);
        resolve(outputPath);
      })
      .on('error', (err) => {
        console.error('FFmpeg preparation error:', err);
        reject(err);
      })
      .save(outputPath);
  });
}