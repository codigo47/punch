import OpenAI from 'openai';
import { promises as fs } from 'fs';
import path from 'path';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export const openaiClient = openai;

// GPT-4 Text Analysis
export async function analyzeTaskWithGPT4(prompt: string, content: string) {
  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: prompt
        },
        {
          role: "user",
          content: content
        }
      ],
      temperature: 0.7,
      max_tokens: 1000
    });

    return completion.choices[0]?.message?.content || '';
  } catch (error) {
    console.error('Error with GPT-4:', error);
    throw error;
  }
}

// Whisper Audio Transcription
export async function transcribeAudioWithWhisper(audioBuffer: Buffer, filename: string) {
  try {
    // Create a File-like object from buffer
    const audioFile = new File([audioBuffer], filename, { 
      type: 'audio/wav' 
    });

    const transcription = await openai.audio.transcriptions.create({
      file: audioFile,
      model: "whisper-1",
      language: "en", // Can be auto-detected if omitted
      response_format: "text"
    });

    return transcription;
  } catch (error) {
    console.error('Error with Whisper:', error);
    throw error;
  }
}

// Vision Analysis (for images)
export async function analyzeImageWithGPT4Vision(imagePath: string, prompt: string) {
  try {
    // Read image file and convert to base64
    const imageBuffer = await fs.readFile(imagePath);
    const base64Image = imageBuffer.toString('base64');
    const mimeType = path.extname(imagePath).toLowerCase() === '.png' ? 'image/png' : 'image/jpeg';
    const base64Url = `data:${mimeType};base64,${base64Image}`;
    
    console.log(`Analyzing image with GPT-4 Vision: ${path.basename(imagePath)}`);
    
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            {
              type: "image_url",
              image_url: {
                url: base64Url,
              },
            },
          ],
        },
      ],
      max_tokens: 1000,
    });

    return response.choices[0]?.message?.content || '';
  } catch (error) {
    console.error('Error with GPT-4 Vision:', error);
    throw error;
  }
}