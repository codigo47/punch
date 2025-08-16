"use client";

import { useState } from "react";
import Link from "next/link";

export default function GenerateTask() {
  const [uploadedContent, setUploadedContent] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-gray-900 text-white" suppressHydrationWarning>
      {/* Header */}
      <header className="flex items-center p-4 border-b border-gray-800">
        <Link href="/" className="mr-4">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div className="flex items-center flex-1 justify-center">
          <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          <h1 className="text-xl font-semibold">AI Task Creator</h1>
        </div>
      </header>

      <main className="px-4 py-6 pb-20">
        {/* Info Box */}
        <div className="bg-gradient-to-r from-pink-600/20 to-cyan-600/20 border border-pink-600/50 rounded-2xl p-6 mb-8">
          <p className="text-center text-gray-200">
            Upload visual/audio content with as much detail as possible and AI will analyze it to create a detailed ticket in seconds
          </p>
        </div>

        {/* Create Content Section */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-6">Create your content</h2>
          
          {/* Media Options */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <button className="bg-gray-800 hover:bg-gray-700 rounded-2xl p-6 flex flex-col items-center justify-center transition-colors">
              <svg className="w-12 h-12 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span className="text-lg">Photo</span>
            </button>
            
            <button className="bg-gray-800 hover:bg-gray-700 rounded-2xl p-6 flex flex-col items-center justify-center transition-colors">
              <svg className="w-12 h-12 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              <span className="text-lg">Video</span>
            </button>
            
            <button className="bg-gray-800 hover:bg-gray-700 rounded-2xl p-6 flex flex-col items-center justify-center transition-colors">
              <svg className="w-12 h-12 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
              <span className="text-lg">Audio</span>
            </button>
          </div>

          {/* Upload Existing Button */}
          <button className="w-full bg-gray-800 hover:bg-gray-700 rounded-2xl p-4 flex items-center justify-center transition-colors mb-6">
            <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <span className="text-lg">Upload existing</span>
          </button>

          {/* Upload Preview Area */}
          <div className="border-2 border-dashed border-gray-700 rounded-2xl p-12 text-center mb-6">
            <p className="text-gray-500 text-lg">
              {uploadedContent || "Uploaded content will appear here"}
            </p>
          </div>

          {/* Discard Button */}
          <button className="w-full bg-gray-800 hover:bg-gray-700 rounded-2xl p-4 flex items-center justify-center transition-colors mb-6">
            <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            <span className="text-lg">Discard</span>
          </button>
        </div>

        {/* Generate Ticket Button */}
        <Link href="/publish-task" className="w-full bg-gradient-to-r from-pink-600 to-cyan-600 hover:from-pink-700 hover:to-cyan-700 rounded-2xl p-4 flex items-center justify-center transition-all">
          <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          <span className="text-lg font-semibold">Generate Ticket</span>
        </Link>
      </main>
    </div>
  );
}