"use client";

import Image from "next/image";
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";

interface Task {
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
  files: FileData[];
  primaryMedia: FileData | null;
  fileCount: number;
}

interface FileData {
  id: string;
  filename: string;
  type: 'image' | 'video' | 'audio';
  size: number;
  url: string;
  uploadedAt: string;
}

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTaskIndex, setSelectedTaskIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [contentHeight, setContentHeight] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [sharedTaskId, setSharedTaskId] = useState<string | null>(null);
  const [isMediaPreviewOpen, setIsMediaPreviewOpen] = useState(false);
  const [selectedMediaIndex, setSelectedMediaIndex] = useState(0);
  
  const searchParams = useSearchParams();

  useEffect(() => {
    // Check if we have a shared task ID in the URL
    const taskIdParam = searchParams.get('taskId');
    if (taskIdParam) {
      setSharedTaskId(taskIdParam);
    }
    
    fetchTasks();
  }, [searchParams]);

  const fetchTasks = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/tasks?limit=30');
      const result = await response.json();
      
      if (response.ok && result.success) {
        setTasks(result.tasks);
        
        // If we have a shared task ID, find it and set as selected
        if (sharedTaskId) {
          const sharedTaskIndex = result.tasks.findIndex((task: Task) => task.id === sharedTaskId);
          if (sharedTaskIndex !== -1) {
            setSelectedTaskIndex(sharedTaskIndex);
          }
        }
      } else {
        console.error('Failed to fetch tasks:', result.error);
        // Fallback to empty array
        setTasks([]);
      }
    } catch (error) {
      console.error('Error fetching tasks:', error);
      setTasks([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleShare = async () => {
    if (tasks.length === 0) return;
    
    const currentTask = tasks[selectedTaskIndex];
    const shareUrl = `${window.location.origin}/t/${currentTask.id}`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          url: shareUrl,
        });
      } catch (error) {
        console.log('Error sharing:', error);
        // Fallback to copying to clipboard
        await copyToClipboard(shareUrl);
      }
    } else {
      // Fallback to copying to clipboard
      await copyToClipboard(shareUrl);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      alert('Link copied to clipboard!');
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
      alert('Failed to copy link');
    }
  };

  const openMediaPreview = (index: number) => {
    setSelectedMediaIndex(index);
    setIsMediaPreviewOpen(true);
  };

  const closeMediaPreview = () => {
    setIsMediaPreviewOpen(false);
  };

  const navigateMedia = (direction: 'prev' | 'next') => {
    const currentTask = tasks[selectedTaskIndex];
    if (direction === 'prev') {
      setSelectedMediaIndex(prev => 
        prev === 0 ? currentTask.files.length - 1 : prev - 1
      );
    } else {
      setSelectedMediaIndex(prev => 
        prev === currentTask.files.length - 1 ? 0 : prev + 1
      );
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getTaskImage = (task: Task) => {
    if (task.primaryMedia && task.primaryMedia.type === 'image') {
      return task.primaryMedia.url;
    }
    // Fallback to placeholder
    return 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=400&h=300&fit=crop';
  };

  const getPriorityColor = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case 'high':
      case 'urgent':
        return 'bg-red-500';
      case 'medium':
        return 'bg-yellow-500';
      case 'low':
        return 'bg-green-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'in progress':
      case 'in_progress':
        return 'text-orange-300';
      case 'completed':
        return 'text-green-300';
      case 'pending':
        return 'text-yellow-300';
      case 'urgent':
        return 'text-red-300';
      default:
        return 'text-gray-300';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white relative">
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-gray-800 rounded-2xl p-8 flex flex-col items-center space-y-4 shadow-2xl border border-gray-700">
            {/* Spinner */}
            <div className="relative">
              <div className="w-16 h-16 border-4 border-gray-600 rounded-full"></div>
              <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-cyan-500 border-r-pink-500 rounded-full animate-spin"></div>
            </div>
            
            {/* Text */}
            <div className="text-center">
              <p className="text-white text-lg font-medium">Loading tasks</p>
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
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl mb-4">No tasks found</p>
          <a 
            href="/generate-task" 
            className="bg-orange-500 hover:bg-orange-600 px-6 py-3 rounded-lg text-white font-medium transition-colors"
          >
            Create your first task
          </a>
        </div>
      </div>
    );
  }

  const selectedTask = tasks[selectedTaskIndex];
  const nextTaskIndex = (selectedTaskIndex + 1) % tasks.length;
  const prevTaskIndex = (selectedTaskIndex - 1 + tasks.length) % tasks.length;
  const nextTask = tasks[nextTaskIndex];
  const prevTask = tasks[prevTaskIndex];

  const handleTaskChange = (newIndex: number) => {
    if (newIndex !== selectedTaskIndex) {
      setSelectedTaskIndex(newIndex);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const startX = e.touches[0].clientX;
    setIsDragging(true);
    setDragOffset(0);
    e.currentTarget.dataset.startX = startX.toString();
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    const startX = parseFloat(e.currentTarget.dataset.startX || '0');
    const currentX = e.touches[0].clientX;
    const offset = currentX - startX;
    setDragOffset(offset);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const startX = parseFloat(e.currentTarget.dataset.startX || '0');
    const endX = e.changedTouches[0].clientX;
    const diffX = startX - endX;

    setIsDragging(false);

    if (Math.abs(diffX) > 100) {
      setIsTransitioning(true);
      const targetOffset = diffX > 0 ?
        -(typeof window !== 'undefined' ? window.innerWidth : 375) :
        (typeof window !== 'undefined' ? window.innerWidth : 375);

      setDragOffset(targetOffset);

      setTimeout(() => {
        if (diffX > 0) {
          handleTaskChange(nextTaskIndex);
        } else {
          handleTaskChange(prevTaskIndex);
        }
        setDragOffset(0);
        setIsTransitioning(false);
      }, 300);
    } else {
      setIsTransitioning(true);
      setDragOffset(0);
      setTimeout(() => {
        setIsTransitioning(false);
      }, 300);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white pb-20" suppressHydrationWarning>
      {/* Header with Task List */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-gray-900/95 backdrop-blur border-b border-gray-800">
        <div
          className="flex overflow-x-auto py-2 px-4 gap-6 scrollbar-hide"
          style={{
            scrollBehavior: 'smooth'
          }}
          ref={(el) => {
            if (el) {
              const selectedButton = el.children[selectedTaskIndex] as HTMLElement;
              if (selectedButton) {
                selectedButton.scrollIntoView({
                  behavior: 'smooth',
                  block: 'nearest',
                  inline: 'center'
                });
              }
            }
          }}
        >
          {tasks.map((task, index) => (
            <button
              key={task.id}
              onClick={() => handleTaskChange(index)}
              className={`whitespace-nowrap text-sm font-medium transition-all duration-300 ${
                index === selectedTaskIndex
                  ? 'text-orange-400 font-bold'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              {task.title}
            </button>
          ))}
        </div>
      </header>

      {/* Task Detail Overlays Container */}
      <div
        className="fixed inset-0 z-30 overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Previous Task (Right side, shows when dragging right) */}
        {dragOffset > 0 && (
          <div
            className={`absolute inset-0 overflow-y-auto ${
              isTransitioning ? 'transition-transform duration-300 ease-out' : ''
            }`}
            style={{
              transform: `translateX(${dragOffset - (typeof window !== 'undefined' ? window.innerWidth : 375)}px)`,
              opacity: 1
            }}
          >
            <div
              className="absolute top-0 left-0 right-0"
              style={{
                backgroundImage: `url(${getTaskImage(prevTask)})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundAttachment: 'local',
                filter: 'blur(20px)',
                transform: 'scale(1.1)',
                height: '100%',
                minHeight: '100vh'
              }}
            />
            <div className="absolute top-0 left-0 right-0 backdrop-blur-xl bg-black/70" style={{ height: '100%', minHeight: '100vh' }} />
            <div className="relative min-h-screen pb-24 p-6 pt-16 text-white">
              <div className="flex items-center justify-between mb-6 mt-8">
                <h2 className="text-xl font-bold flex-1 mr-4 line-clamp-1">{prevTask.title}</h2>
                <span className={`px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap ${getPriorityColor(prevTask.priority)}`}>
                  {prevTask.priority}
                </span>
              </div>

              <div className="flex items-center gap-2 mb-6">
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-600">
                    <Image
                      src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop&crop=face"
                      alt={prevTask.assignor}
                      width={40}
                      height={40}
                      className="object-cover"
                    />
                  </div>
                  <span className="ml-2">{prevTask.assignor}</span>
                </div>
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-600">
                    <Image
                      src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face"
                      alt={prevTask.assignee}
                      width={40}
                      height={40}
                      className="object-cover"
                    />
                  </div>
                  <span className="ml-2">{prevTask.assignee}</span>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-2">Summary</h3>
                <p className="text-gray-200">{prevTask.summary}</p>
              </div>

              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-2">Description</h3>
                <p className="text-gray-200 leading-relaxed">{prevTask.description}</p>
              </div>

              <div className="mb-4">
                <h3 className="text-xl font-semibold mb-2">Location</h3>
                <p className="text-gray-200">{prevTask.location}</p>
              </div>

              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-2">Due</h3>
                <p className="text-gray-200">{formatDate(prevTask.dueDate)}</p>
              </div>
            </div>
          </div>
        )}

        {/* Current Task */}
        <div
          className={`absolute inset-0 overflow-y-auto ${
            isTransitioning ? 'transition-transform duration-300 ease-out' : ''
          }`}
          style={{
            transform: `translateX(${dragOffset}px)`,
            opacity: 1
          }}
        >
          <div className="fixed inset-0">
            <Image
              src={getTaskImage(selectedTask)}
              alt=""
              fill
              className="object-cover"
            />
            <div
              className="absolute inset-0 backdrop-blur-xl bg-black/70"
              style={{ height: contentHeight > 0 ? `${contentHeight}px` : '100vh' }}
            />
          </div>

          <div
            className="relative min-h-screen pb-24 p-6 pt-16 text-white"
            ref={(el) => {
              if (el) {
                const height = el.scrollHeight;
                if (height !== contentHeight) {
                  setContentHeight(height);
                }
              }
            }}
          >
            <div className="flex items-center justify-between mb-6 mt-8">
              <h2 className="text-xl font-bold flex-1 mr-4 line-clamp-1">{selectedTask.title}</h2>
              <span className={`px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap ${getPriorityColor(selectedTask.priority)}`}>
                {selectedTask.priority}
              </span>
            </div>

            <div className="flex items-center gap-2 mb-6">
              <div className="flex items-center">
                <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-600">
                  <Image
                    src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop&crop=face"
                    alt={selectedTask.assignor}
                    width={40}
                    height={40}
                    className="object-cover"
                  />
                </div>
                <span className="ml-2">{selectedTask.assignor}</span>
              </div>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
              <div className="flex items-center">
                <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-600">
                  <Image
                    src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face"
                    alt={selectedTask.assignee}
                    width={40}
                    height={40}
                    className="object-cover"
                  />
                </div>
                <span className="ml-2">{selectedTask.assignee}</span>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="text-xl font-semibold mb-2">Summary</h3>
              <p className="text-gray-200">{selectedTask.summary}</p>
            </div>

            <div className="mb-6">
              <h3 className="text-xl font-semibold mb-2">Description</h3>
              <p className="text-gray-200 leading-relaxed">{selectedTask.description}</p>
            </div>

            <div className="mb-4">
              <h3 className="text-xl font-semibold mb-2">Location</h3>
              <p className="text-gray-200">{selectedTask.location}</p>
            </div>

            {selectedTask.projectName && (
              <div className="mb-4">
                <h3 className="text-xl font-semibold mb-2">Project</h3>
                <p className="text-gray-200">{selectedTask.projectName}</p>
              </div>
            )}

            {(selectedTask.street || selectedTask.state || selectedTask.zip) && (
              <div className="mb-4">
                <h3 className="text-xl font-semibold mb-2">Address</h3>
                <p className="text-gray-200">
                  {[selectedTask.street, selectedTask.state, selectedTask.zip].filter(Boolean).join(', ')}
                </p>
              </div>
            )}

            {selectedTask.trade && (
              <div className="mb-4">
                <h3 className="text-xl font-semibold mb-2">Trade</h3>
                <p className="text-gray-200">{selectedTask.trade}</p>
              </div>
            )}

            <div className="mb-6">
              <h3 className="text-xl font-semibold mb-2">Due</h3>
              <p className="text-gray-200">{formatDate(selectedTask.dueDate)}</p>
            </div>

            {/* File Thumbnails */}
            {selectedTask.files.length > 0 && (
              <div className="flex gap-3 mb-8">
                {selectedTask.files.slice(0, 3).map((file, index) => (
                  <button
                    key={index}
                    onClick={() => openMediaPreview(index)}
                    className="relative w-24 h-24 rounded-lg overflow-hidden hover:opacity-80 transition-opacity"
                  >
                    {file.type === 'image' ? (
                      <Image
                        src={file.url}
                        alt={file.filename}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-700 flex items-center justify-center">
                        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          {file.type === 'video' ? (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          ) : (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                          )}
                        </svg>
                      </div>
                    )}
                    {file.type === 'video' && (
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                        <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                          <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M8 5v14l11-7z" />
                          </svg>
                        </div>
                      </div>
                    )}
                  </button>
                ))}
                {selectedTask.files.length > 3 && (
                  <button
                    onClick={() => openMediaPreview(3)}
                    className="w-24 h-24 rounded-lg bg-gray-700 flex items-center justify-center hover:bg-gray-600 transition-colors"
                  >
                    <span className="text-white">+{selectedTask.files.length - 3}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Next Task (Left side, shows when dragging left) */}
        {dragOffset < 0 && (
          <div
            className={`absolute inset-0 overflow-y-auto ${
              isTransitioning ? 'transition-transform duration-300 ease-out' : ''
            }`}
            style={{
              transform: `translateX(${dragOffset + (typeof window !== 'undefined' ? window.innerWidth : 375)}px)`,
              opacity: 1
            }}
          >
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: `url(${getTaskImage(nextTask)})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundAttachment: 'local',
                filter: 'blur(20px)',
                transform: 'scale(1.1)',
                minHeight: '100%'
              }}
            />
            <div className="absolute inset-0 backdrop-blur-xl bg-black/70" style={{ minHeight: '100%' }} />
            <div className="relative min-h-screen pb-24 p-6 pt-16 text-white">
              <div className="flex items-center justify-between mb-6 mt-8">
                <h2 className="text-xl font-bold flex-1 mr-4 line-clamp-1">{nextTask.title}</h2>
                <span className={`px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap ${getPriorityColor(nextTask.priority)}`}>
                  {nextTask.priority}
                </span>
              </div>

              <div className="flex items-center gap-2 mb-6">
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-600">
                    <Image
                      src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop&crop=face"
                      alt={nextTask.assignor}
                      width={40}
                      height={40}
                      className="object-cover"
                    />
                  </div>
                  <span className="ml-2">{nextTask.assignor}</span>
                </div>
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-600">
                    <Image
                      src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face"
                      alt={nextTask.assignee}
                      width={40}
                      height={40}
                      className="object-cover"
                    />
                  </div>
                  <span className="ml-2">{nextTask.assignee}</span>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-2">Summary</h3>
                <p className="text-gray-200">{nextTask.summary}</p>
              </div>

              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-2">Description</h3>
                <p className="text-gray-200 leading-relaxed">{nextTask.description}</p>
              </div>

              <div className="mb-4">
                <h3 className="text-xl font-semibold mb-2">Location</h3>
                <p className="text-gray-200">{nextTask.location}</p>
              </div>

              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-2">Due</h3>
                <p className="text-gray-200">{formatDate(nextTask.dueDate)}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Floating Action Buttons */}
      <div className="fixed bottom-24 right-4 flex flex-col gap-4 z-40">
        <div className="flex flex-col items-center">
          <button className="w-14 h-14 rounded-full bg-white/10 backdrop-blur hover:bg-white/20 transition-colors flex items-center justify-center">
            <span className="text-xl font-bold">{selectedTask.fileCount || 0}</span>
          </button>
          <span className="text-xs mt-1 text-center text-white">Files</span>
        </div>
        <div className="flex flex-col items-center">
          <button 
            onClick={handleShare}
            className="w-14 h-14 rounded-full bg-white/10 backdrop-blur hover:bg-white/20 transition-colors flex items-center justify-center"
          >
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m9.032 4.026a9.001 9.001 0 01-7.432 0m9.032-4.026A9.001 9.001 0 0112 3c-4.474 0-8.268 3.12-9.032 7.326m0 0A9.001 9.001 0 0012 21c4.474 0 8.268-3.12 9.032-7.326" />
            </svg>
          </button>
          <span className="text-xs mt-1 text-center text-white">Share</span>
        </div>
        <div className="flex flex-col items-center">
          <button className="w-14 h-14 rounded-full bg-orange-500 hover:bg-orange-600 transition-colors flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>
          <span className={`text-xs mt-1 text-center ${getStatusColor(selectedTask.status)}`}>
            {selectedTask.status}
          </span>
        </div>
      </div>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-gray-800 border-t border-gray-700 z-50">
        <div className="flex justify-around items-center h-16">
          <button className="flex flex-col items-center justify-center flex-1 py-2 text-gray-400 hover:text-white transition-colors">
            <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            <span className="text-xs">Home</span>
          </button>

          <button className="flex flex-col items-center justify-center flex-1 py-2 text-gray-400 hover:text-white transition-colors">
            <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <span className="text-xs">Projects</span>
          </button>

          <a href="/generate-task" className="flex items-center justify-center flex-1 py-2">
            <div className="bg-white text-gray-900 w-12 h-12 rounded-lg flex items-center justify-center hover:bg-gray-200 transition-colors">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
              </svg>
            </div>
          </a>

          <button className="flex flex-col items-center justify-center flex-1 py-2 text-gray-400 hover:text-white transition-colors">
            <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
            </svg>
            <span className="text-xs">Feed</span>
          </button>

          <button className="flex flex-col items-center justify-center flex-1 py-2 text-gray-400 hover:text-white transition-colors">
            <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <span className="text-xs">Profile</span>
          </button>
        </div>
      </nav>

      {/* Media Preview Popup */}
      {isMediaPreviewOpen && tasks.length > 0 && selectedTask.files.length > 0 && (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center">
          {/* Close button */}
          <button
            onClick={closeMediaPreview}
            className="absolute top-4 right-4 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors z-10"
          >
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* Navigation arrows */}
          {selectedTask.files.length > 1 && (
            <>
              <button
                onClick={() => navigateMedia('prev')}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors z-10"
              >
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button
                onClick={() => navigateMedia('next')}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors z-10"
              >
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </>
          )}

          {/* Media content */}
          <div className="w-full h-full flex items-center justify-center p-4">
            {selectedTask.files[selectedMediaIndex]?.type === 'image' ? (
              <div className="relative max-w-full max-h-full">
                <Image
                  src={selectedTask.files[selectedMediaIndex].url}
                  alt={selectedTask.files[selectedMediaIndex].filename}
                  width={800}
                  height={600}
                  className="max-w-full max-h-full object-contain rounded-lg"
                />
              </div>
            ) : selectedTask.files[selectedMediaIndex]?.type === 'video' ? (
              <video
                src={selectedTask.files[selectedMediaIndex].url}
                controls
                autoPlay
                className="max-w-full max-h-full rounded-lg"
                style={{ maxWidth: '90vw', maxHeight: '90vh' }}
              />
            ) : selectedTask.files[selectedMediaIndex]?.type === 'audio' ? (
              <div className="bg-gray-800 rounded-2xl p-8 max-w-md w-full">
                <div className="text-center mb-6">
                  <div className="w-20 h-20 bg-gradient-to-r from-cyan-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                    </svg>
                  </div>
                  <h3 className="text-white text-lg font-medium mb-2">Audio File</h3>
                  <p className="text-gray-400 text-sm mb-4">{selectedTask.files[selectedMediaIndex].filename}</p>
                </div>
                <audio
                  src={selectedTask.files[selectedMediaIndex].url}
                  controls
                  className="w-full"
                />
              </div>
            ) : null}
          </div>

          {/* File info bar */}
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/50 backdrop-blur-sm rounded-full px-6 py-2">
            <div className="flex items-center space-x-4 text-white">
              <span className="text-sm font-medium">{selectedTask.files[selectedMediaIndex]?.filename}</span>
              {selectedTask.files.length > 1 && (
                <span className="text-xs text-gray-300">
                  {selectedMediaIndex + 1} of {selectedTask.files.length}
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}