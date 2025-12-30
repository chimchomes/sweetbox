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

## Creating Pages (FE002)

When creating a new page, you can:

1. **Add Existing Forms**: Select from forms already created in the current project
2. **Add Existing Buttons**: Select from buttons already created in the current project
3. **Upload Images**: Upload images that will be appended to the description/purpose field (doesn't delete existing text)
4. **Default Back/Exit Button**: Enable automatic back/exit button for clean navigation

### Page Creation Features

- **Element Association**: Pages can be associated with existing forms and buttons from the same project
- **Image Support**: Upload UI layout images or reference images that get embedded in the page description
- **Auto Navigation**: Option to include default back/exit button for consistent navigation across pages
- **Validation**: All associated elements are validated to ensure they exist in the current project

### Data Storage

Page-element associations are stored in the `button_actions` JSONB field with the following structure:
```json
{
  "page_elements": {
    "forms": ["form_id_1", "form_id_2"],
    "buttons": ["button_id_1", "button_id_2"],
    "default_back_button": true
  }
}
```

