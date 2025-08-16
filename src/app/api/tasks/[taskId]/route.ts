import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient, Task, TaskFile, File } from '@/generated/prisma';
import { analyzeTaskWithGPT4, transcribeAudioWithWhisper, analyzeImageWithGPT4Vision } from '@/lib/openai';
import { extractAudioFromVideoBuffer, prepareAudioForWhisper } from '@/lib/ffmpeg';
import { extractLocationFromImage } from '@/lib/exif';
import { getLocationDetails } from '@/lib/nominatim';
import { promises as fs } from 'fs';
import path from 'path';

const prisma = new PrismaClient();

// Types
interface TaskWithFiles extends Task {
  task_files: (TaskFile & { file: File })[];
}

interface AnalysisResults {
  images: Array<{
    filename: string;
    analysis: string;
    hasGpsData?: boolean;
  }>;
  videos: Array<{
    filename: string;
    transcription: string;
  }>;
  audio: Array<{
    filename: string;
    transcription: string;
  }>;
  generatedSummary: string;
  generatedDescription: string;
  detectedLocation: string;
  suggestedTrade: string;
  estimatedPriority: string;
  extractedLocation: any;
}

interface ParsedAIAnalysis {
  title: string;
  summary: string;
  description: string;
  trade: string;
  priority: string;
  estimatedDuration: string;
  materialsNeeded: string;
  safetyNotes: string;
}

// Helper Functions
async function getTaskWithFiles(taskId: string): Promise<TaskWithFiles | null> {
  return await prisma.task.findUnique({
    where: { uuid: taskId },
    include: {
      task_files: {
        include: {
          file: true
        }
      }
    }
  });
}

async function extractLocationFromFiles(taskFiles: (TaskFile & { file: File })[]): Promise<{
  locationDetails: any;
  firstImageWithGps: string | null;
  extractedLocation: any;
}> {
  let locationDetails = null;
  let firstImageWithGps = null;
  let extractedLocation = null;

  for (const taskFile of taskFiles) {
    const file = taskFile.file;
    
    if (file.type === 'image' && !firstImageWithGps) {
      try {
        console.log(`Attempting to extract GPS data from image: ${file.name}`);
        const filePath = path.join(process.cwd(), file.path);
        const imageLocation = await extractLocationFromImage(filePath);
        
        if (imageLocation) {
          console.log(`GPS data found in ${file.name}:`, imageLocation);
          firstImageWithGps = file.name;
          extractedLocation = imageLocation;
          
          // Get detailed address information
          locationDetails = await getLocationDetails(
            imageLocation.latitude, 
            imageLocation.longitude
          );
          
          if (locationDetails) {
            console.log('Address details obtained:', locationDetails);
          } else {
            console.log('Failed to get address details from coordinates');
          }
          break; // Stop after finding first image with GPS
        } else {
          console.log(`No GPS data found in ${file.name}`);
        }
      } catch (locationError) {
        console.error(`Error extracting location from ${file.name}:`, locationError);
      }
    }
  }

  return { locationDetails, firstImageWithGps, extractedLocation };
}

async function processImageFile(file: File, firstImageWithGps: string | null): Promise<{
  filename: string;
  analysis: string;
  hasGpsData?: boolean;
}> {
  const filePath = path.join(process.cwd(), file.path);
  
  // Analyze image with GPT-4 Vision
  const imageAnalysis = await analyzeImageWithGPT4Vision(
    filePath,
    "Analyze this maintenance image and describe what maintenance issue or repair work is needed. Include details about visible damage, wear, or problems that require attention."
  );

  return {
    filename: file.name,
    analysis: imageAnalysis,
    hasGpsData: file.name === firstImageWithGps
  };
}

async function processVideoFile(file: File): Promise<{
  filename: string;
  transcription: string;
}> {
  const filePath = path.join(process.cwd(), file.path);
  
  // Extract audio from video
  const videoBuffer = await fs.readFile(filePath);
  const { audioBuffer } = await extractAudioFromVideoBuffer(
    videoBuffer,
    'temp_session',
    file.name
  );

  // Transcribe audio with Whisper
  const transcription = await transcribeAudioWithWhisper(
    audioBuffer,
    file.name.replace(/\.[^/.]+$/, '.wav')
  );

  return {
    filename: file.name,
    transcription: transcription
  };
}

async function processAudioFile(file: File): Promise<{
  filename: string;
  transcription: string;
}> {
  const filePath = path.join(process.cwd(), file.path);
  
  // Prepare audio for Whisper
  const preparedAudioPath = await prepareAudioForWhisper(filePath);
  const audioBuffer = await fs.readFile(preparedAudioPath);

  // Transcribe with Whisper
  const transcription = await transcribeAudioWithWhisper(
    audioBuffer,
    path.basename(preparedAudioPath)
  );

  return {
    filename: file.name,
    transcription: transcription
  };
}

async function processAllFiles(
  taskFiles: (TaskFile & { file: File })[],
  firstImageWithGps: string | null
): Promise<AnalysisResults> {
  const analysisResults: AnalysisResults = {
    images: [],
    videos: [],
    audio: [],
    generatedSummary: '',
    generatedDescription: '',
    detectedLocation: '',
    suggestedTrade: '',
    estimatedPriority: '',
    extractedLocation: null
  };

  for (const taskFile of taskFiles) {
    const file = taskFile.file;
    console.log(`Processing file: ${file.name} (${file.type})`);

    try {
      if (file.type === 'image') {
        const imageResult = await processImageFile(file, firstImageWithGps);
        analysisResults.images.push(imageResult);
      } else if (file.type === 'video') {
        const videoResult = await processVideoFile(file);
        analysisResults.videos.push(videoResult);
      } else if (file.type === 'audio') {
        const audioResult = await processAudioFile(file);
        analysisResults.audio.push(audioResult);
      }
    } catch (fileError) {
      console.error(`Error processing file ${file.name}:`, fileError);
    }
  }

  return analysisResults;
}

async function generateAIAnalysis(task: TaskWithFiles, analysisResults: AnalysisResults): Promise<ParsedAIAnalysis> {
  const systemPrompt = `You are an expert maintenance coordinator who analyzes repair tasks. 
  You must respond ONLY with valid JSON in the exact format specified below.`;

  const contextPrompt = `
  Based on the following maintenance task information and analysis results, generate improved task details.

  Current task: ${task.title}
  Original description: ${task.description}
  Location: ${task.location}
  Project: ${task.project_name}
  
  File Analysis Results:
  ${JSON.stringify(analysisResults, null, 2)}

  Respond with ONLY valid JSON in this exact format:
  {
    "title": "Clear, specific title describing the maintenance issue",
    "summary": "Brief 1-2 sentence summary of the problem",
    "description": "Detailed description including: problem description, observed symptoms, potential causes, recommended actions, estimated time/materials needed, safety considerations if applicable",
    "trade": "Most appropriate trade category (Plumbing, HVAC, Electrical, General Maintenance, Carpentry, Painting, etc.)",
    "priority": "Priority level (Low, Medium, High, Urgent)",
    "estimatedDuration": "Estimated time to complete (e.g., '2-3 hours', '1 day', '2-4 hours')",
    "materialsNeeded": "List of likely materials or parts needed",
    "safetyNotes": "Any safety considerations or precautions"
  }

  Ensure the response is valid JSON with no additional text or formatting.`;

  const aiAnalysis = await analyzeTaskWithGPT4(systemPrompt, contextPrompt);

  // Parse AI JSON response
  try {
    return JSON.parse(aiAnalysis);
  } catch (parseError) {
    console.error('Failed to parse AI response as JSON:', parseError);
    console.log('Raw AI response:', aiAnalysis);
    
    // Fallback to default values
    return {
      title: task.title,
      summary: `Maintenance task: ${task.title}`,
      description: task.description || 'No detailed description available.',
      trade: task.trade || 'General Maintenance',
      priority: task.priority || 'Medium',
      estimatedDuration: '2-3 hours',
      materialsNeeded: 'To be determined based on inspection',
      safetyNotes: 'Follow standard safety protocols'
    };
  }
}

async function updateTaskWithResults(
  taskId: string,
  parsedAnalysis: ParsedAIAnalysis,
  locationDetails: any
): Promise<Task> {
  // Prepare update data
  const updateData: any = {
    title: parsedAnalysis.title,
    summary: parsedAnalysis.summary,
    description: parsedAnalysis.description,
    trade: parsedAnalysis.trade,
    priority: parsedAnalysis.priority,
    updated_at: new Date()
  };

  // Add location data if extracted
  if (locationDetails) {
    updateData.street = locationDetails.street;
    updateData.state = locationDetails.state;
    updateData.zip = locationDetails.zip;
    updateData.location = locationDetails.location;
    
    console.log('Updating task with location data:');
    console.log(`- Street: ${locationDetails.street}`);
    console.log(`- State: ${locationDetails.state}`);
    console.log(`- ZIP: ${locationDetails.zip}`);
    console.log(`- Location: ${locationDetails.location}`);
  } else {
    console.log('No location data to update in task');
  }

  return await prisma.task.update({
    where: { uuid: taskId },
    data: updateData
  });
}

// Main endpoint
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ taskId: string }> }
) {
  try {
    const { taskId } = await params;
    const { action } = await request.json();

    if (action !== 'process_with_ai') {
      return NextResponse.json(
        { error: 'Invalid action' },
        { status: 400 }
      );
    }

    // Get task with files
    const task = await getTaskWithFiles(taskId);
    if (!task) {
      return NextResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      );
    }

    console.log('\n========== PROCESSING TASK WITH AI ==========');
    console.log(`Task ID: ${taskId}`);
    console.log(`Files to process: ${task.task_files.length}`);

    // Extract location from images
    const { locationDetails, firstImageWithGps, extractedLocation } = await extractLocationFromFiles(task.task_files);

    // Process all files
    const analysisResults = await processAllFiles(task.task_files, firstImageWithGps);
    analysisResults.extractedLocation = extractedLocation;

    // Generate AI analysis
    const parsedAnalysis = await generateAIAnalysis(task, analysisResults);

    // Update analysis results with parsed data
    analysisResults.generatedSummary = parsedAnalysis.summary;
    analysisResults.generatedDescription = parsedAnalysis.description;
    analysisResults.suggestedTrade = parsedAnalysis.trade;
    analysisResults.estimatedPriority = parsedAnalysis.priority;

    // Update task in database
    const updatedTask = await updateTaskWithResults(taskId, parsedAnalysis, locationDetails);

    console.log(`Task updated with AI analysis`);
    console.log('============================================\n');

    // Prepare file URLs for frontend
    const filesWithUrls = task.task_files.map(taskFile => {
      const file = taskFile.file;
      // Convert file path to public URL
      const relativePath = file.path.replace(/^\.files\//, '');
      const publicUrl = `/api/files/${relativePath}`;
      
      return {
        id: file.id,
        filename: file.name,
        type: file.type,
        size: file.size,
        url: publicUrl,
        uploadedAt: file.created_at
      };
    });

    // Find primary media for preview (video first, then first image)
    const videos = filesWithUrls.filter(f => f.type === 'video');
    const images = filesWithUrls.filter(f => f.type === 'image');
    const primaryMedia = videos.length > 0 ? videos[0] : (images.length > 0 ? images[0] : null);

    return NextResponse.json({
      success: true,
      task: {
        id: updatedTask.uuid,
        title: updatedTask.title,
        summary: updatedTask.summary,
        description: updatedTask.description,
        location: updatedTask.location,
        street: updatedTask.street,
        state: updatedTask.state,
        zip: updatedTask.zip,
        trade: updatedTask.trade,
        priority: updatedTask.priority,
        status: updatedTask.status,
        projectName: updatedTask.project_name,
        assignor: updatedTask.assignor,
        assignee: updatedTask.assignee,
        dueDate: updatedTask.due_date,
        createdAt: updatedTask.created_at,
        updatedAt: updatedTask.updated_at
      },
      files: filesWithUrls,
      primaryMedia: primaryMedia,
      analysis: analysisResults,
      aiGeneratedData: {
        title: parsedAnalysis.title,
        summary: parsedAnalysis.summary,
        description: parsedAnalysis.description,
        trade: parsedAnalysis.trade,
        priority: parsedAnalysis.priority,
        estimatedDuration: parsedAnalysis.estimatedDuration,
        materialsNeeded: parsedAnalysis.materialsNeeded,
        safetyNotes: parsedAnalysis.safetyNotes
      },
      locationData: locationDetails ? {
        coordinates: extractedLocation,
        address: locationDetails,
        extractedFrom: firstImageWithGps
      } : null,
      message: 'Task processed with AI successfully'
    });

  } catch (error) {
    console.error('Error processing task with AI:', error);
    return NextResponse.json(
      { error: 'Failed to process task with AI', details: error },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}