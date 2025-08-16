import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient, FileType } from '@/generated/prisma';

const prisma = new PrismaClient();

// GET /api/tasks - Fetch latest tasks
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '30');
    const offset = parseInt(searchParams.get('offset') || '0');

    const tasks = await prisma.task.findMany({
      take: limit,
      skip: offset,
      orderBy: {
        created_at: 'desc'
      },
      include: {
        task_files: {
          include: {
            file: true
          }
        }
      }
    });

    // Transform tasks to include file URLs and primary media
    const transformedTasks = tasks.map(task => {
      // Convert file paths to public URLs
      const filesWithUrls = task.task_files.map(taskFile => {
        const file = taskFile.file;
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

      // Find primary media (video first, then first image)
      const videos = filesWithUrls.filter(f => f.type === 'video');
      const images = filesWithUrls.filter(f => f.type === 'image');
      const primaryMedia = videos.length > 0 ? videos[0] : (images.length > 0 ? images[0] : null);

      return {
        id: task.uuid,
        title: task.title,
        summary: task.summary,
        description: task.description,
        location: task.location,
        street: task.street,
        state: task.state,
        zip: task.zip,
        trade: task.trade,
        priority: task.priority,
        status: task.status,
        projectName: task.project_name,
        assignor: task.assignor,
        assignee: task.assignee,
        dueDate: task.due_date,
        createdAt: task.created_at,
        updatedAt: task.updated_at,
        files: filesWithUrls,
        primaryMedia: primaryMedia,
        fileCount: filesWithUrls.length
      };
    });

    return NextResponse.json({
      success: true,
      tasks: transformedTasks,
      total: transformedTasks.length,
      limit,
      offset
    });

  } catch (error) {
    console.error('Error fetching tasks:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tasks', details: error },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    
    const {
      title,
      summary,
      description,
      location,
      projectName,
      street,
      state,
      zip,
      trade,
      dueDate,
      priority,
      status,
      assignor,
      assignee,
      files,
      sessionId
    } = data;

    // Validate required fields
    if (!title || !location || !dueDate || !files || files.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Create task with files in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // 1. Create the task
      const task = await tx.task.create({
        data: {
          title,
          summary: summary || `Task: ${title}`,
          description: description || '',
          location,
          project_name: projectName || 'Default Project',
          street: street || '',
          state: state || '',
          zip: zip || '',
          trade: trade || 'General',
          due_date: new Date(dueDate),
          priority: priority || 'Medium',
          status: status || 'Pending',
          assignor: assignor || 'System',
          assignee: assignee || 'Unassigned'
        }
      });

      // 2. Create files
      const fileRecords = await Promise.all(
        files.map(async (file: any) => {
          // Determine FileType enum value
          let fileType: FileType;
          if (file.type === 'image') {
            fileType = FileType.image;
          } else if (file.type === 'video') {
            fileType = FileType.video;
          } else if (file.type === 'audio') {
            fileType = FileType.audio;
          } else {
            // Default to image if type is unknown
            fileType = FileType.image;
          }

          return await tx.file.create({
            data: {
              name: file.filename,
              path: file.path,
              type: fileType
            }
          });
        })
      );

      // 3. Create TaskFile relationships
      await Promise.all(
        fileRecords.map(async (file, index) => {
          await tx.taskFile.create({
            data: {
              task_id: task.uuid,
              file_id: file.uuid
            }
          });
        })
      );

      // 4. Return the created task with files
      const taskWithFiles = await tx.task.findUnique({
        where: { uuid: task.uuid },
        include: {
          task_files: {
            include: {
              file: true
            }
          }
        }
      });

      return taskWithFiles;
    });

    // Log the creation
    console.log('\n========== TASK CREATED WITH FILES ==========');
    console.log(`Task ID: ${result?.uuid}`);
    console.log(`Title: ${result?.title}`);
    console.log(`Files: ${result?.task_files.length} files attached`);
    console.log(`Session ID: ${sessionId}`);
    console.log(`Created at: ${result?.created_at}`);
    console.log('============================================\n');

    return NextResponse.json({
      success: true,
      task: result,
      message: 'Task created successfully with files'
    });

  } catch (error) {
    console.error('Error creating task:', error);
    return NextResponse.json(
      { error: 'Failed to create task', details: error },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}