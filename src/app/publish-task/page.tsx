"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";

export default function PublishTask() {
  const [dueDate, setDueDate] = useState("September 12, 2025");
  const [isGenerating, setIsGenerating] = useState<boolean>(true);
  const [taskId, setTaskId] = useState<string | null>(null);
  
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
      } else {
        console.error('Failed to process task:', result.error);
      }
    } catch (error) {
      console.error('Error processing task:', error);
    } finally {
      setIsGenerating(false);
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
        {/* Video Section */}
        <div className="mb-6">
          <p className="text-gray-400 text-sm mb-2">Video</p>
          <div className="relative w-full h-48 bg-gray-800 rounded-lg overflow-hidden">
            <Image
              src="https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800&h=400&fit=crop"
              alt="Toilet video"
              fill
              className="object-cover"
            />
            <div className="absolute top-3 right-3 bg-white rounded-full p-2">
              <svg className="w-5 h-5 text-cyan-500" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Task Summary */}
        <div className="mb-6">
          <h2 className="text-gray-400 text-sm mb-2">Task summary</h2>
          <p className="text-white">Toilet not flushing properly in Unit 204B - water continuously running</p>
        </div>

        {/* Task Description */}
        <div className="mb-6">
          <h2 className="text-gray-400 text-sm mb-2">Task description</h2>
          <p className="text-gray-300 text-sm leading-relaxed">
            Tenant reports that the toilet in the master bathroom is not flushing completely and water keeps running after flush. Upon initial inspection, it appears the flapper valve is warped and not sealing properly. The valve may also need adjustment. Water level seems normal. This is affecting the tenant&apos;s daily routine and potentially wasting water. Need to replace flapper valve and adjust chain tension to restore proper function.
          </p>
        </div>

        {/* Location */}
        <div className="mb-6">
          <h2 className="text-gray-400 text-sm mb-2">Location</h2>
          <div className="bg-gray-800 rounded-lg p-3">
            <p className="text-white">Unit 204B Master bath</p>
          </div>
        </div>

        {/* Project */}
        <div className="mb-6">
          <h2 className="text-gray-400 text-sm mb-2">Project</h2>
          <select className="w-full bg-gray-800 rounded-lg p-3 text-white appearance-none cursor-pointer">
            <option>180 Maiden Lane</option>
          </select>
        </div>

        {/* Address */}
        <div className="mb-6">
          <h2 className="text-gray-400 text-sm mb-2">Address</h2>
          <div className="bg-gray-800 rounded-lg p-3 flex items-center justify-between">
            <p className="text-white">180 Maiden Lane New York, NY 10012</p>
            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
        </div>

        {/* Trade */}
        <div className="mb-6">
          <h2 className="text-gray-400 text-sm mb-2">Trade</h2>
          <select className="w-full bg-gray-800 rounded-lg p-3 text-white appearance-none cursor-pointer">
            <option>Plumbing</option>
          </select>
        </div>

        {/* Priority */}
        <div className="mb-6">
          <h2 className="text-gray-400 text-sm mb-2">Priority</h2>
          <select className="w-full bg-gray-800 rounded-lg p-3 text-white appearance-none cursor-pointer">
            <option value="high" className="text-orange-400">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        {/* Assignor */}
        <div className="mb-6">
          <h2 className="text-gray-400 text-sm mb-2">Assignor</h2>
          <select className="w-full bg-gray-800 rounded-lg p-3 text-white appearance-none cursor-pointer">
            <option>Sarah Martinez - Property Manager</option>
          </select>
        </div>

        {/* Assignee */}
        <div className="mb-6">
          <h2 className="text-gray-400 text-sm mb-2">Assignee</h2>
          <select className="w-full bg-gray-800 rounded-lg p-3 text-white appearance-none cursor-pointer">
            <option>Mike Thompson - Plumber</option>
          </select>
        </div>

        {/* Due Date */}
        <div className="mb-6">
          <h2 className="text-gray-400 text-sm mb-2">Due date</h2>
          <button className="w-full bg-gray-800 rounded-lg p-3 text-white flex items-center justify-between">
            <div className="flex items-center">
              <svg className="w-5 h-5 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>{dueDate}</span>
            </div>
          </button>
        </div>

        {/* Uploaded Content */}
        <div className="mb-6">
          <h2 className="text-gray-400 text-sm mb-2">Uploaded content</h2>
          <div className="space-y-2 mb-4">
            <div className="bg-gray-800 rounded-lg p-3 flex items-center justify-between">
              <div className="flex items-center">
                <svg className="w-5 h-5 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span className="text-sm">20240828_062808_AUQ.HEIC</span>
              </div>
              <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            <div className="bg-gray-800 rounded-lg p-3 flex items-center justify-between">
              <div className="flex items-center">
                <svg className="w-5 h-5 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span className="text-sm">52140828_062808_AUQ.mov</span>
              </div>
              <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
          </div>
          
          <button className="w-full bg-gray-800 rounded-lg p-3 flex items-center justify-center text-gray-400 hover:bg-gray-700 transition-colors">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <span>Upload additional content</span>
          </button>
        </div>

        {/* Audio Transcript */}
        <div className="mb-8">
          <h2 className="text-gray-400 text-sm mb-2">Audio transcript</h2>
          <div className="bg-gray-800 rounded-lg p-4">
            <p className="text-gray-300 text-sm leading-relaxed">
              Alright, so I&apos;m here in Unit 204B looking at this toilet issue. As you can see here, when I flush the toilet... there we go... you can hear that the water just keeps running. Let me lift up the tank lid here... okay, so you can have a better view - there&apos;s the rubber piece here at the bottom - it&apos;s not sealing properly against the flush seat. You can see it&apos;s warped on the edges. The chain length looks okay, but I think we need to replace this flapper entirely. Also notice the water level is fine, so the fill valve is working correctly. This is a pretty straightforward repair - should take about 15-20 minutes once we get the right parts. I&apos;ll need a new flapper valve that fits this Kohler model and maybe some cleaning supplies to get that mineral buildup off the seat.
            </p>
          </div>
        </div>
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