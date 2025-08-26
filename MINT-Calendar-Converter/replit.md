# Excel to Calendar Converter

## Overview

A full-stack web application that converts Excel spreadsheets (.xlsx, .xls) into ICS calendar files. Users can upload Excel files containing event data, and the application intelligently maps columns to calendar event fields (title, date, time, location, description) before generating downloadable ICS files that can be imported into calendar applications.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side is built with React 18 using TypeScript and modern tooling:
- **React Router**: Uses Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Framework**: shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **File Handling**: react-dropzone for drag-and-drop file uploads
- **Build System**: Vite for fast development and optimized production builds

The frontend follows a component-based architecture with clear separation of concerns:
- Page components handle routing and high-level state
- Feature components manage specific functionality (file upload, processing status, results)
- UI components provide reusable design system elements

### Backend Architecture
The server is built with Express.js in TypeScript using an ES modules setup:
- **File Processing**: Multer for multipart form handling, XLSX library for Excel parsing
- **Calendar Generation**: ICS library for creating standard calendar files
- **Data Storage**: Abstracted storage interface with in-memory implementation
- **Error Handling**: Centralized error middleware with structured error responses

The backend uses a layered architecture:
- Route handlers manage HTTP requests/responses
- Business logic handles file processing and column mapping
- Storage layer abstracts data persistence

### Data Storage Solutions
Currently implements in-memory storage with an interface-based design for easy migration:
- **Storage Interface**: Defines contracts for user and job management operations
- **Memory Implementation**: Uses Maps for development and testing
- **Database Ready**: Drizzle ORM configured for PostgreSQL migration with schema definitions

### Column Mapping Intelligence
The application includes smart column detection that automatically maps Excel headers to calendar fields:
- Pattern-based matching using regular expressions
- Supports common naming conventions for event data
- Manual override capability for user corrections
- Handles multiple time formats and date patterns

### File Processing Pipeline
Multi-stage processing ensures reliable conversion:
1. **Upload Validation**: File type and size checking
2. **Preview Generation**: Initial parsing and column detection
3. **User Review**: Column mapping verification and adjustment
4. **Conversion**: Event data extraction and ICS generation
5. **Download**: Secure file delivery with cleanup

### Authentication and Authorization Mechanisms
Basic user system implemented with session-based authentication:
- User registration and login functionality
- Password-based authentication (ready for hashing implementation)
- Session management for tracking conversion jobs
- No complex role-based permissions (single user type)

## External Dependencies

### Frontend Dependencies
- **@tanstack/react-query**: Server state management and caching
- **react-dropzone**: File upload with drag-and-drop support
- **wouter**: Lightweight React routing
- **@radix-ui/***: Accessible UI component primitives
- **tailwindcss**: Utility-first CSS framework
- **date-fns**: Date manipulation and formatting

### Backend Dependencies
- **express**: Web application framework
- **multer**: Multipart form data handling
- **xlsx**: Excel file parsing and manipulation
- **ics**: ICS calendar file generation
- **drizzle-orm**: Type-safe database ORM
- **@neondatabase/serverless**: PostgreSQL database adapter

### Development and Build Tools
- **vite**: Fast build tool and development server
- **typescript**: Static type checking
- **tsx**: TypeScript execution for Node.js
- **esbuild**: Fast JavaScript bundler for production
- **drizzle-kit**: Database migrations and schema management

### Database Integration
- **PostgreSQL**: Primary database (Neon serverless)
- **Drizzle ORM**: Type-safe database operations
- **Migration System**: Schema versioning and deployment