"use client";

import { useParams } from 'next/navigation';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function SharedTask() {
  const params = useParams();
  const router = useRouter();
  const taskId = params.taskId as string;

  useEffect(() => {
    if (taskId) {
      // Redirect to main page with taskId as query parameter
      router.replace(`/?taskId=${taskId}`);
    }
  }, [taskId, router]);

  return (
    <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
        <p>Loading shared task...</p>
      </div>
    </div>
  );
}