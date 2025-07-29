# Rest-Express Portfolio Application

## Overview

This is a full-stack web application built as a personal portfolio site for Aaron Vessels, a finance professional. The application features a modern React frontend with Express.js backend, designed to showcase professional experience, projects, and provide document downloads. The architecture follows a clean separation between client and server code with shared type definitions.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized production builds
- **UI Framework**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation resolvers

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Session Management**: PostgreSQL-based sessions using connect-pg-simple
- **API Design**: RESTful endpoints focused on document downloads

### Development Environment
- **Hot Reloading**: Vite dev server with HMR integration
- **TypeScript**: Strict mode enabled with path mapping
- **ESM**: Full ES modules support throughout the stack
- **Error Handling**: Runtime error overlay for development

## Key Components

### Database Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema**: User authentication schema with UUID primary keys
- **Migrations**: Managed through Drizzle Kit
- **Validation**: Zod schemas for type-safe database operations

### Authentication System
- **Storage Interface**: Abstracted storage layer supporting in-memory and database backends
- **User Management**: Basic user creation and retrieval operations
- **Session Handling**: PostgreSQL-based session storage

### File Serving
- **Document Downloads**: Secure file download endpoints for PDFs and Excel files
- **Static Assets**: Express static file serving for production builds
- **Error Handling**: Graceful 404 handling for missing files

### UI Components
- **Design System**: Comprehensive Shadcn/ui component library
- **Responsive Design**: Mobile-first approach with Tailwind breakpoints
- **Accessibility**: ARIA-compliant components from Radix UI
- **Dark Mode**: Built-in dark mode support with CSS variables

## Data Flow

### Client-Server Communication
1. **React Frontend** makes API requests to Express backend
2. **TanStack Query** handles caching, loading states, and error handling
3. **Express Routes** process requests and interact with database/file system
4. **Drizzle ORM** manages database queries and type safety
5. **Response Data** flows back through the same chain with proper error handling

### File Download Flow
1. User clicks download link in React component
2. Browser initiates GET request to Express download endpoint
3. Express validates file path and sends file using `res.download()`
4. File is served with appropriate headers and error handling

### Development Data Flow
1. **Vite Dev Server** proxies API requests to Express backend
2. **HMR** updates frontend without losing state
3. **TypeScript** provides compile-time type checking across the stack
4. **Shared Types** ensure consistency between frontend and backend

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React, React DOM, React Hook Form
- **Backend**: Express.js, Node.js runtime
- **Database**: PostgreSQL via Neon Database, Drizzle ORM
- **Build Tools**: Vite, esbuild, TypeScript compiler

### UI and Styling
- **Radix UI**: Comprehensive primitive component library
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library
- **Class Variance Authority**: Component variant management

### Development Tools
- **Replit Integration**: Runtime error modal and cartographer for Replit environment
- **PostCSS**: CSS processing with Tailwind and Autoprefixer
- **ESLint/Prettier**: Code formatting and linting (implied by project structure)

### Database and Validation
- **Drizzle Kit**: Database migration and introspection tools
- **Zod**: Runtime type validation and schema definition
- **@neondatabase/serverless**: Serverless PostgreSQL client

## Deployment Strategy

### Build Process
1. **Frontend Build**: Vite builds React application to `dist/public`
2. **Backend Build**: esbuild bundles Express server to `dist/index.js`
3. **Static Assets**: Frontend build output served by Express in production
4. **Type Checking**: TypeScript compilation validates entire codebase

### Environment Configuration
- **Development**: Vite dev server with Express backend running separately
- **Production**: Single Express server serving both API and static frontend
- **Database**: Environment variable-based configuration for DATABASE_URL
- **Replit**: Special handling for Replit deployment environment

### File Structure
- **Monorepo Structure**: Client, server, and shared code in organized directories
- **Path Aliases**: TypeScript path mapping for clean imports
- **Asset Management**: Static assets and documents served from public directory
- **Migration Management**: Database schema changes tracked in migrations folder

The application is designed to be easily deployable on Replit while maintaining the flexibility to deploy elsewhere with minimal configuration changes.