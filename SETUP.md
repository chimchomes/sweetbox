# SweetBox Local Setup Guide

## Prerequisites
- Node.js 18+ installed
- npm or yarn package manager
- Supabase account and project

## Setup Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Environment Variables
Create a `.env.local` file in the root directory with your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

You can find these values in your Supabase project settings under "API".

### 3. Set Up Database
Run the SQL schema file in your Supabase SQL Editor:

```bash
# The schema file is located at:
export/sweetbox_001_db_schema.sql
```

This will create the following tables:
- `projects` - Project metadata
- `elements` - Pages, forms, buttons
- `versions` - Version snapshots

### 4. Run the Development Server
```bash
npm run dev
```

The app will be available at `http://localhost:3000`

## Project Structure

- `/app` - Next.js app directory with pages and API routes
- `/components` - React components
- `/lib` - Utility functions (database, compilation, HTTP helpers)
- `/export` - Database schema and exported specs

## Available Pages

- `/` - Home page
- `/dashboard` - Project dashboard with elements overview
- `/versions` - Version management and comparison
- `/editor` - Element editor (WIP)

## API Routes

- `/api/projects` - List projects
- `/api/compile` - Compile project to developer spec
- `/api/versions` - Version management
- `/api/elements/[id]` - Element operations
- `/api/pages`, `/api/forms`, `/api/buttons` - Element type-specific routes

