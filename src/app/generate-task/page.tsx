"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";

export default function GenerateTask() {
  const [uploadedContent, setUploadedContent] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [capturedFiles, setCapturedFiles] = useState<Array<{
    filename: string;
    path: string;
    type: 'image' | 'video' | 'audio';
    url: string;
    size?: number;
    duration?: string;
  }>>([]);
  
  const photoInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  // Generate or retrieve session ID
  useEffect(() => {
    let storedSessionId = sessionStorage.getItem('sessionId');
    if (!storedSessionId) {
      storedSessionId = `session_${Date.now()}_${Math.random().toString(36).substring(7)}`;
      sessionStorage.setItem('sessionId', storedSessionId);
    }
    setSessionId(storedSessionId);
  }, []);

  const handlePhotoCapture = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setIsUploading(true);
      try {
        // Create form data
        const formData = new FormData();
        formData.append('file', file);
        formData.append('sessionId', sessionId);
        formData.append('type', 'photo');

        // Upload file to server
        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData
        });

        const result = await response.json();

        if (response.ok) {
          const fileUrl = URL.createObjectURL(file);
          
          const newFile = {
            filename: result.filename,
            path: result.path,
            type: 'image' as const,
            url: fileUrl,
            size: file.size
          };
          
          setCapturedFiles(prev => [...prev, newFile]);
          setUploadedContent(`Photo captured: ${result.filename}`);
          
          // Log file information to terminal
          console.log('\n========== FILE CAPTURED & SAVED ==========');
          console.log(`Filename: ${result.filename}`);
          console.log(`Path: ${result.path}`);
          console.log(`Type: image`);
          console.log(`Size: ${(file.size / 1024).toFixed(2)} KB`);
          console.log(`Session ID: ${sessionId}`);
          console.log(`Timestamp: ${new Date().toISOString()}`);
          console.log(`Status: SAVED TO DISK`);
          console.log('==========================================\n');
        } else {
          console.error('Upload failed:', result.error);
          alert('Failed to save file to disk');
        }
      } catch (error) {
        console.error('Error uploading file:', error);
        alert('Error saving file');
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleVideoCapture = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('video/')) {
      setIsUploading(true);
      try {
        // Create form data
        const formData = new FormData();
        formData.append('file', file);
        formData.append('sessionId', sessionId);
        formData.append('type', 'video');

        // Upload file to server
        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData
        });

        const result = await response.json();

        if (response.ok) {
          const fileUrl = URL.createObjectURL(file);
          
          const newFile = {
            filename: result.filename,
            path: result.path,
            type: 'video' as const,
            url: fileUrl,
            size: file.size
          };
          
          setCapturedFiles(prev => [...prev, newFile]);
          setUploadedContent(`Video captured: ${result.filename}`);
          
          // Log file information to terminal
          console.log('\n========== FILE CAPTURED & SAVED ==========');
          console.log(`Filename: ${result.filename}`);
          console.log(`Path: ${result.path}`);
          console.log(`Type: video`);
          console.log(`Size: ${(file.size / 1024 / 1024).toFixed(2)} MB`);
          console.log(`Session ID: ${sessionId}`);
          console.log(`Timestamp: ${new Date().toISOString()}`);
          console.log(`Status: SAVED TO DISK`);
          console.log('==========================================\n');
        } else {
          console.error('Upload failed:', result.error);
          alert('Failed to save file to disk');
        }
      } catch (error) {
        console.error('Error uploading file:', error);
        alert('Error saving file');
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setIsUploading(true);
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const fileType = file.type.startsWith('image/') ? 'photo' : 
                        file.type.startsWith('video/') ? 'video' : 
                        'file';
        
        try {
          // Create form data
          const formData = new FormData();
          formData.append('file', file);
          formData.append('sessionId', sessionId);
          formData.append('type', fileType);

          // Upload file to server
          const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData
          });

          const result = await response.json();

          if (response.ok) {
            const fileUrl = URL.createObjectURL(file);
            
            const newFile = {
              filename: result.filename,
              path: result.path,
              type: file.type.startsWith('image/') ? 'image' as const : 
                    file.type.startsWith('video/') ? 'video' as const : 
                    'audio' as const,
              url: fileUrl,
              size: file.size
            };
            
            setCapturedFiles(prev => [...prev, newFile]);
            
            // Log file information to terminal
            console.log('\n========== FILE UPLOADED & SAVED ==========');
            console.log(`Filename: ${result.filename}`);
            console.log(`Path: ${result.path}`);
            console.log(`Type: ${fileType}`);
            console.log(`Size: ${(file.size / 1024).toFixed(2)} KB`);
            console.log(`Session ID: ${sessionId}`);
            console.log(`Timestamp: ${new Date().toISOString()}`);
            console.log(`Status: SAVED TO DISK`);
            console.log('==========================================\n');
          } else {
            console.error('Upload failed:', result.error);
          }
        } catch (error) {
          console.error('Error uploading file:', error);
        }
      }
      
      setUploadedContent(`${files.length} file(s) uploaded from gallery`);
      setIsUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white relative" suppressHydrationWarning>
      {/* Loading Popup for Uploads */}
      {isUploading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-gray-800 rounded-2xl p-8 flex flex-col items-center space-y-4 shadow-2xl border border-gray-700">
            {/* Spinner */}
            <div className="relative">
              <div className="w-16 h-16 border-4 border-gray-600 rounded-full"></div>
              <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-cyan-500 border-r-pink-500 rounded-full animate-spin"></div>
            </div>
            
            {/* Text */}
            <div className="text-center">
              <p className="text-white text-lg font-medium">Uploading files</p>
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
          <div className="grid grid-cols-2 gap-4 mb-6">
            {/* Hidden file inputs */}
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handlePhotoCapture}
              style={{ display: 'none' }}
            />
            <input
              ref={videoInputRef}
              type="file"
              accept="video/*"
              capture="environment"
              onChange={handleVideoCapture}
              style={{ display: 'none' }}
            />
            
            <button 
              onClick={() => photoInputRef.current?.click()}
              className="bg-gray-800 hover:bg-gray-700 rounded-2xl p-6 flex flex-col items-center justify-center transition-colors"
            >
              <svg className="w-12 h-12 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span className="text-lg">Photo</span>
            </button>
            
            <button 
              onClick={() => videoInputRef.current?.click()}
              className="bg-gray-800 hover:bg-gray-700 rounded-2xl p-6 flex flex-col items-center justify-center transition-colors"
            >
              <svg className="w-12 h-12 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              <span className="text-lg">Video</span>
            </button>
          </div>

          {/* Hidden gallery input */}
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*,video/*"
            multiple
            onChange={handleGalleryUpload}
            style={{ display: 'none' }}
          />

          {/* Upload Existing Button */}
          <button 
            onClick={() => galleryInputRef.current?.click()}
            className="w-full bg-gray-800 hover:bg-gray-700 rounded-2xl p-4 flex items-center justify-center transition-colors mb-6"
          >
            <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <span className="text-lg">Upload existing</span>
          </button>

          {/* Upload Preview Area */}
          <div className="border-2 border-dashed border-gray-700 rounded-2xl p-6 mb-6">
            {capturedFiles.length > 0 ? (
              <div className="space-y-3">
                {capturedFiles.map((file, index) => (
                  <div key={index} className="bg-gray-800 rounded-xl p-3 flex items-center justify-between group hover:bg-gray-750 transition-colors">
                    <div className="flex items-center flex-1 min-w-0">
                      {/* File type icon */}
                      <div className="mr-3 flex-shrink-0">
                        {file.type === 'image' ? (
                          <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        ) : file.type === 'video' ? (
                          <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                        ) : (
                          <div className="w-12 h-12 bg-gray-700 rounded-lg flex items-center justify-center">
                            <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          </div>
                        )}
                      </div>
                      
                      {/* File info */}
                      <div className="flex-1 min-w-0">
                        {file.type === 'audio' ? (
                          <div className="flex items-center space-x-2">
                            <button className="text-gray-400 hover:text-white">
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            </button>
                            <div className="flex-1 h-8 bg-gray-700 rounded relative overflow-hidden">
                              <div className="absolute inset-0 flex items-center px-2">
                                <div className="w-full flex items-center space-x-0.5">
                                  {[...Array(30)].map((_, i) => (
                                    <div 
                                      key={i} 
                                      className="bg-gray-500 rounded-full" 
                                      style={{
                                        width: '2px',
                                        height: `${Math.random() * 20 + 10}px`
                                      }}
                                    />
                                  ))}
                                </div>
                              </div>
                            </div>
                            <span className="text-gray-400 text-sm">+ 0:34</span>
                          </div>
                        ) : (
                          <p className="text-gray-300 truncate">{file.filename}</p>
                        )}
                      </div>
                    </div>
                    
                    {/* Delete button */}
                    <button 
                      onClick={() => {
                        setCapturedFiles(prev => prev.filter((_, i) => i !== index));
                        if (capturedFiles.length === 1) {
                          setUploadedContent(null);
                        }
                      }}
                      className="ml-3 text-gray-500 hover:text-gray-300 flex-shrink-0"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-lg text-center py-8">
                Uploaded content will appear here
              </p>
            )}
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
        <button 
          onClick={async () => {
            if (capturedFiles.length === 0) {
              alert('Please upload at least one file');
              return;
            }

            setIsGenerating(true);

            try {
              // Prepare task data
              const taskData = {
                title: 'New Maintenance Task',
                summary: `Task created with ${capturedFiles.length} file(s)`,
                description: 'Task generated from mobile upload',
                location: 'Unit 000',
                projectName: '180 Maiden Lane',
                street: '180 Maiden Lane',
                state: 'NY',
                zip: '10012',
                trade: 'General Maintenance',
                dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
                priority: 'Medium',
                status: 'Pending',
                assignor: 'Mobile User',
                assignee: 'Unassigned',
                files: capturedFiles.map(f => ({
                  filename: f.filename,
                  path: f.path,
                  type: f.type
                })),
                sessionId: sessionId
              };

              // Send to API
              const response = await fetch('/api/tasks', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify(taskData)
              });

              const result = await response.json();

              if (response.ok) {
                console.log('Task created successfully:', result);
                // Navigate to publish-task page with task ID
                window.location.href = `/publish-task?taskId=${result.task.uuid}`;
              } else {
                throw new Error(result.error || 'Failed to create task');
              }
            } catch (error) {
              console.error('Error creating task:', error);
              alert('Failed to create task. Please try again.');
              setIsGenerating(false);
            }
          }}
          className="w-full bg-gradient-to-r from-pink-600 to-cyan-600 hover:from-pink-700 hover:to-cyan-700 rounded-2xl p-4 flex items-center justify-center transition-all"
        >
          <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          <span className="text-lg font-semibold">Generate Ticket</span>
        </button>
      </main>
    </div>
  );
}