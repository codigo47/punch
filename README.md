# Punch - AI-Powered Task Management Web Application

A modern, responsive task management web application built with Next.js 15, featuring AI-powered task analysis, file uploads, location extraction, and media sharing capabilities. Designed with a mobile-first approach and Instagram Stories-like swipe navigation.

## 🚀 Features

- **AI-Powered Task Analysis**: Automatically analyze uploaded images, videos, and audio to generate detailed task descriptions
- **Media Upload & Processing**: Support for photos, videos, and audio files with real-time AI processing
- **Location Extraction**: Extract GPS coordinates from image EXIF data and reverse geocode addresses
- **Interactive Swipe Navigation**: Instagram Stories-like interface for browsing tasks
- **Media Preview**: Full-screen media viewer with navigation for images, videos, and audio
- **Task Sharing**: Native device sharing with shareable URLs
- **Real-time Processing**: Live loading states and progress indicators
- **Responsive Design**: Mobile-first design with touch gestures and responsive layouts

## 🛠️ Tech Stack

### Core Technologies
- **Next.js 15.4.6** - React framework with App Router
- **React 19.1.0** - Frontend library
- **TypeScript 5** - Type safety
- **Tailwind CSS 4** - Utility-first styling
- **Prisma 6.14.0** - Database ORM
- **PostgreSQL 16** - Database

### AI & Media Processing
- **OpenAI API 5.12.2** - GPT-4, GPT-4 Vision, and Whisper integration
- **FFmpeg (fluent-ffmpeg 2.1.3)** - Video-to-audio conversion
- **exifr 7.1.3** - EXIF data extraction from images

### Development Tools
- **ESLint 9** - Code linting
- **Docker Compose** - Database containerization

## 📋 Prerequisites

- **Node.js 18+**
- **Docker & Docker Compose**
- **OpenAI API Key**

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd punch/web
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Variables
Create a `.env` file in the root directory:

```env
# Database Configuration
DATABASE_URL="postgresql://punch:punch123@localhost:5566/punch?schema=public"

# OpenAI API Configuration
OPENAI_API_KEY="your-openai-api-key-here"
```

### 4. Start Database with Docker
```bash
# Start PostgreSQL container
docker-compose up -d

# Verify container is running
docker ps
```

The database will be available at:
- **Host**: localhost
- **Port**: 5566
- **Database**: punch
- **Username**: punch
- **Password**: punch123

### 5. Database Setup
```bash
# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma db push

# (Optional) View database in Prisma Studio
npx prisma studio
```

### 6. Start Development Server
```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to see the application.

## 🗄️ Database Schema

### Tables Overview

#### `task` Table
Main task entity containing all task information:
- `uuid` (UUID) - Primary key
- `title` (String) - Task title
- `summary` (String) - Brief task summary
- `description` (String) - Detailed description
- `location` (Text) - Task location
- `project_name` (String) - Associated project
- `street`, `state`, `zip` (String) - Address components
- `trade` (Text) - Trade category (Plumbing, HVAC, etc.)
- `due_date` (DateTime) - Task deadline
- `priority` (String) - Priority level (Low, Medium, High, Urgent)
- `status` (String) - Current status
- `assignor`, `assignee` (String) - Task assignment info
- `created_at`, `updated_at` (DateTime) - Timestamps

#### `file` Table
Stores uploaded media files:
- `uuid` (UUID) - Primary key
- `name` (String) - Original filename
- `path` (String) - File system path
- `type` (FileType) - Enum: image, video, audio
- `created_at`, `updated_at` (DateTime) - Timestamps

#### `task_file` Table
Many-to-many relationship between tasks and files:
- `task_id` (UUID) - Foreign key to task
- `file_id` (UUID) - Foreign key to file
- Composite primary key

## 🌐 API Endpoints

### Task Management

#### `GET /api/tasks`
Fetch latest tasks with pagination
- **Query Parameters**:
  - `limit` (optional): Number of tasks (default: 30)
  - `offset` (optional): Pagination offset (default: 0)
- **Response**: Array of tasks with file URLs and primary media

#### `POST /api/tasks`
Create a new task with files
- **Body**: Task data with file references
- **Response**: Created task with relationships

#### `PATCH /api/tasks/[taskId]`
Process task with AI analysis
- **Body**: `{ action: 'process_with_ai' }`
- **Processing**:
  - Analyze images with GPT-4 Vision
  - Extract audio from videos and transcribe with Whisper
  - Extract GPS data and reverse geocode locations
  - Generate structured task analysis
- **Response**: Complete task data with AI analysis

### File Management

#### `POST /api/upload`
Upload files to server
- **Body**: FormData with file, sessionId, and type
- **Storage**: Files saved to `.files/{sessionId}/` directory
- **Response**: File metadata with server path

#### `GET /api/files/[...path]`
Serve uploaded files publicly
- **Path**: Relative path within .files directory
- **Security**: Path validation to prevent directory traversal
- **Response**: File content with appropriate headers

## 🎯 Application Flow

### 1. Task Creation (`/generate-task`)
- Upload photos, videos, or audio files
- Files are saved to session-specific directories
- Real-time file preview and management
- Generate task with basic metadata

### 2. AI Processing (`/publish-task`)
- Automatic redirection after task creation
- AI analyzes all uploaded content:
  - **Images**: Maintenance issue identification
  - **Videos**: Audio extraction and transcription
  - **Audio**: Direct transcription
  - **Location**: GPS extraction and address lookup
- Real-time loading indicators during processing

### 3. Task Management (`/`)
- Instagram Stories-like swipe navigation
- Real-time task data from database
- Media preview with full-screen viewer
- Native sharing capabilities

### 4. Task Sharing (`/t/[taskId]`)
- Shareable URLs for individual tasks
- Automatic redirection to main interface
- Direct task selection from shared links

## 🎨 Key Features

### AI-Powered Analysis
- **Image Analysis**: GPT-4 Vision identifies maintenance issues and damage
- **Audio Transcription**: Whisper converts speech to text for detailed descriptions
- **Location Detection**: Automatic GPS extraction and address resolution
- **Structured Output**: AI generates priority, trade category, and detailed descriptions

### Media Handling
- **Multi-format Support**: Images (JPEG, PNG, HEIC), Videos (MP4, MOV), Audio (WAV, M4A)
- **Real-time Preview**: Instant file previews during upload
- **Full-screen Viewer**: Swipeable media gallery with navigation
- **Responsive Sizing**: Automatic media optimization for different screen sizes

### Mobile-First Design
- **Touch Gestures**: Swipe navigation between tasks
- **Responsive Interface**: Optimized for mobile and desktop
- **Native Sharing**: Device-level sharing integration
- **Smooth Animations**: Instagram Stories-inspired transitions

## 🔧 Development Commands

```bash
# Development
npm run dev          # Start development server with Turbopack
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint

# Database
npx prisma generate  # Generate Prisma client
npx prisma db push   # Push schema changes
npx prisma studio    # Open database browser
npx prisma migrate   # Run migrations

# Docker
docker-compose up -d     # Start services
docker-compose down      # Stop services
docker-compose logs      # View logs
```

## 📁 Project Structure

```
src/
├── app/
│   ├── api/                 # API routes
│   │   ├── files/          # File serving
│   │   ├── tasks/          # Task management
│   │   └── upload/         # File upload
│   ├── generate-task/      # Task creation page
│   ├── publish-task/       # AI processing page
│   ├── t/[taskId]/        # Shared task redirect
│   └── page.tsx           # Main task interface
├── lib/                    # Utility libraries
│   ├── openai.ts          # AI integration
│   ├── ffmpeg.ts          # Video processing
│   ├── exif.ts            # Image metadata
│   └── nominatim.ts       # Geocoding
└── generated/
    └── prisma/            # Generated Prisma client
```

## 🔐 Security & Best Practices

- **File Path Validation**: Prevents directory traversal attacks
- **Environment Variables**: Sensitive data stored securely
- **Type Safety**: Full TypeScript coverage
- **Error Handling**: Comprehensive error management
- **Input Validation**: Server-side validation for all inputs

## 📱 Browser Support

- **Modern browsers** with ES2020 support
- **Mobile Safari** and **Chrome Mobile** optimized
- **Progressive Web App** features ready

---

Built with ❤️ using Next.js, TypeScript, and modern web technologies.