import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const sessionId = formData.get('sessionId') as string;
    const fileType = formData.get('type') as string;

    if (!file || !sessionId) {
      return NextResponse.json(
        { error: 'File and session ID are required' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Create timestamp for filename
    const timestamp = Date.now();
    const extension = file.name.split('.').pop();
    const filename = `${fileType}_${timestamp}.${extension}`;

    // Create directory path
    const dirPath = path.join(process.cwd(), '.files', sessionId);
    
    // Create directory if it doesn't exist
    await mkdir(dirPath, { recursive: true });

    // Full file path
    const filePath = path.join(dirPath, filename);
    
    // Write file
    await writeFile(filePath, buffer);

    // Return file info
    return NextResponse.json({
      filename,
      path: `.files/${sessionId}/${filename}`,
      type: fileType,
      size: file.size,
      message: 'File uploaded successfully'
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Failed to upload file' },
      { status: 500 }
    );
  }
}