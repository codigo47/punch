"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

interface TaskData {
  id: string;
  title: string;
  summary: string;
  description: string;
  location: string;
  street: string;
  state: string;
  zip: string;
  trade: string;
  priority: string;
  status: string;
  projectName: string;
  assignor: string;
  assignee: string;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
}

interface FileData {
  id: string;
  filename: string;
  type: 'image' | 'video' | 'audio';
  size: number;
  url: string;
  uploadedAt: string;
}

interface AnalysisData {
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
}

interface LocationData {
  coordinates: {
    latitude: number;
    longitude: number;
  };
  address: any;
  extractedFrom: string;
}

export default function PublishTask() {
  const [isGenerating, setIsGenerating] = useState<boolean>(true);
  const [taskId, setTaskId] = useState<string | null>(null);
  const [taskData, setTaskData] = useState<TaskData | null>(null);
  const [files, setFiles] = useState<FileData[]>([]);
  const [primaryMedia, setPrimaryMedia] = useState<FileData | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisData | null>(null);
  const [locationData, setLocationData] = useState<LocationData | null>(null);
  
  const searchParams = useSearchParams();

  // Extract taskId from query string and process task
  useEffect(() => {
    const id = searchParams.get('taskId');
    if (id) {
      setTaskId(id);
      processTaskWithAI(id);
    } else {
      // No taskId, just show loading for demo
      setTimeout(() => {
        setIsGenerating(false);
      }, 2000);
    }
  }, [searchParams]);

  const processTaskWithAI = async (taskId: string) => {
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          action: 'process_with_ai'
        })
      });

      const result = await response.json();
      
      if (response.ok) {
        console.log('Task processed with AI:', result);
        setTaskData(result.task);
        setFiles(result.files || []);
        setPrimaryMedia(result.primaryMedia || null);
        setAnalysis(result.analysis || null);
        setLocationData(result.locationData || null);
      } else {
        console.error('Failed to process task:', result.error);
      }
    } catch (error) {
      console.error('Error processing task:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getAudioTranscription = () => {
    if (!analysis) return null;
    
    // Combine all transcriptions from videos and audio
    const allTranscriptions = [
      ...analysis.videos.map(v => v.transcription),
      ...analysis.audio.map(a => a.transcription)
    ].filter(Boolean);

    return allTranscriptions.length > 0 ? allTranscriptions.join(' ') : null;
  };

  const getPriorityColor = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case 'high':
      case 'urgent':
        return 'text-red-400';
      case 'medium':
        return 'text-yellow-400';
      case 'low':
        return 'text-green-400';
      default:
        return 'text-gray-400';
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white relative" suppressHydrationWarning>
      {/* Loading Popup */}
      {isGenerating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-gray-800 rounded-2xl p-8 flex flex-col items-center space-y-4 shadow-2xl border border-gray-700">
            {/* Spinner */}
            <div className="relative">
              <div className="w-16 h-16 border-4 border-gray-600 rounded-full"></div>
              <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-cyan-500 border-r-pink-500 rounded-full animate-spin"></div>
            </div>
            
            {/* Text */}
            <div className="text-center">
              <p className="text-white text-lg font-medium">Generating task context</p>
              <p className="text-gray-400 text-sm mt-1">Please wait...</p>
            </div>
            
            {/* Progress dots */}
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-cyan-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
              <div className="w-2 h-2 bg-pink-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
              <div className="w-2 h-2 bg-cyan-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="flex items-center p-4 border-b border-gray-800">
        <Link href="/generate-task" className="mr-4">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <h1 className="text-xl font-semibold flex-1">Task Details</h1>
      </header>

      <main className="px-4 py-6 pb-32">
        {/* Primary Media Section */}
        {primaryMedia && (
          <div className="mb-6">
            <p className="text-gray-400 text-sm mb-2">
              {primaryMedia.type === 'video' ? 'Video' : 'Image'}
            </p>
            <div className="relative w-full h-48 bg-gray-800 rounded-lg overflow-hidden">
              {primaryMedia.type === 'video' ? (
                <video
                  src={primaryMedia.url}
                  className="w-full h-full object-cover"
                  controls
                  poster={primaryMedia.url}
                />
              ) : (
                <img
                  src={primaryMedia.url}
                  alt={primaryMedia.filename}
                  className="w-full h-full object-cover"
                />
              )}
              {primaryMedia.type === 'video' && (
                <div className="absolute top-3 right-3 bg-white rounded-full p-2">
                  <svg className="w-5 h-5 text-cyan-500" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Task Summary */}
        {taskData?.summary && (
          <div className="mb-6">
            <h2 className="text-gray-400 text-sm mb-2">Task summary</h2>
            <p className="text-white">{taskData.summary}</p>
          </div>
        )}

        {/* Task Description */}
        {taskData?.description && (
          <div className="mb-6">
            <h2 className="text-gray-400 text-sm mb-2">Task description</h2>
            <p className="text-gray-300 text-sm leading-relaxed">
              {taskData.description}
            </p>
          </div>
        )}

        {/* Location */}
        {taskData?.location && (
          <div className="mb-6">
            <h2 className="text-gray-400 text-sm mb-2">Location</h2>
            <div className="bg-gray-800 rounded-lg p-3">
              <p className="text-white">{taskData.location}</p>
            </div>
          </div>
        )}

        {/* Project */}
        {taskData?.projectName && (
          <div className="mb-6">
            <h2 className="text-gray-400 text-sm mb-2">Project</h2>
            <div className="bg-gray-800 rounded-lg p-3">
              <p className="text-white">{taskData.projectName}</p>
            </div>
          </div>
        )}

        {/* Address */}
        {(taskData?.street || taskData?.state || taskData?.zip) && (
          <div className="mb-6">
            <h2 className="text-gray-400 text-sm mb-2">Address</h2>
            <div className="bg-gray-800 rounded-lg p-3 flex items-center justify-between">
              <p className="text-white">
                {[taskData.street, taskData.state, taskData.zip].filter(Boolean).join(', ')}
                {locationData && (
                  <span className="block text-xs text-gray-400 mt-1">
                    GPS: {locationData.extractedFrom}
                  </span>
                )}
              </p>
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
          </div>
        )}

        {/* Trade */}
        {taskData?.trade && (
          <div className="mb-6">
            <h2 className="text-gray-400 text-sm mb-2">Trade</h2>
            <div className="bg-gray-800 rounded-lg p-3">
              <p className="text-white">{taskData.trade}</p>
            </div>
          </div>
        )}

        {/* Priority */}
        {taskData?.priority && (
          <div className="mb-6">
            <h2 className="text-gray-400 text-sm mb-2">Priority</h2>
            <div className="bg-gray-800 rounded-lg p-3">
              <p className={`font-medium ${getPriorityColor(taskData.priority)}`}>
                {taskData.priority}
              </p>
            </div>
          </div>
        )}

        {/* Assignor */}
        {taskData?.assignor && (
          <div className="mb-6">
            <h2 className="text-gray-400 text-sm mb-2">Assignor</h2>
            <div className="bg-gray-800 rounded-lg p-3">
              <p className="text-white">{taskData.assignor}</p>
            </div>
          </div>
        )}

        {/* Assignee */}
        {taskData?.assignee && (
          <div className="mb-6">
            <h2 className="text-gray-400 text-sm mb-2">Assignee</h2>
            <div className="bg-gray-800 rounded-lg p-3">
              <p className="text-white">{taskData.assignee}</p>
            </div>
          </div>
        )}

        {/* Due Date */}
        {taskData?.dueDate && (
          <div className="mb-6">
            <h2 className="text-gray-400 text-sm mb-2">Due date</h2>
            <div className="bg-gray-800 rounded-lg p-3 flex items-center">
              <svg className="w-5 h-5 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="text-white">{formatDate(taskData.dueDate)}</span>
            </div>
          </div>
        )}

        {/* Uploaded Content */}
        {files.length > 0 && (
          <div className="mb-6">
            <h2 className="text-gray-400 text-sm mb-2">Uploaded content</h2>
            <div className="space-y-2 mb-4">
              {files.map((file, index) => (
                <div key={index} className="bg-gray-800 rounded-lg p-3 flex items-center justify-between">
                  <div className="flex items-center">
                    <svg className="w-5 h-5 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      {file.type === 'image' ? (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      ) : file.type === 'video' ? (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      ) : (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      )}
                    </svg>
                    <div>
                      <span className="text-sm text-white block">{file.filename}</span>
                      <span className="text-xs text-gray-400">{formatFileSize(file.size)}</span>
                    </div>
                  </div>
                  <a 
                    href={file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cyan-400 hover:text-cyan-300"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Audio Transcript */}
        {getAudioTranscription() && (
          <div className="mb-8">
            <h2 className="text-gray-400 text-sm mb-2">Audio transcript</h2>
            <div className="bg-gray-800 rounded-lg p-4">
              <p className="text-gray-300 text-sm leading-relaxed">
                {getAudioTranscription()}
              </p>
            </div>
          </div>
        )}
      </main>

      {/* Fixed Bottom Buttons */}
      <div className="fixed bottom-0 left-0 right-0 bg-gray-900 border-t border-gray-800 p-4 space-y-3">
        <button className="w-full bg-gray-800 hover:bg-gray-700 rounded-2xl p-4 flex items-center justify-center transition-colors">
          <svg className="w-5 h-5 mr-2 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
          <span className="text-red-400 font-medium">Discard</span>
        </button>
        
        <Link href="/" className="w-full bg-green-600 hover:bg-green-700 rounded-2xl p-4 flex items-center justify-center transition-colors">
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <span className="font-semibold">Publish task</span>
        </Link>
      </div>
    </div>
  );
}