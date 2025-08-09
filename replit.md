# JMKO Prints - Self Service Printing Kiosk

## Overview

JMKO Prints is a full-stack web application designed for a self-service printing kiosk system. The application allows users to upload documents through multiple methods (direct upload, QR code-based mobile upload), configure printing settings (paper size, color mode, copies), and process payments for print jobs. The system provides real-time queue management and supports both printing and photocopying services.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The frontend is built using **React 18** with TypeScript, utilizing a modern component-based architecture. Key architectural decisions include:

- **Routing**: Uses Wouter for lightweight client-side routing instead of React Router for better performance in a kiosk environment
- **State Management**: Leverages React Query (TanStack Query) for server state management, eliminating the need for complex state management libraries like Redux
- **UI Framework**: Implements shadcn/ui component library built on Radix UI primitives for accessible, customizable components
- **Styling**: Uses Tailwind CSS with custom design tokens for consistent theming throughout the kiosk interface
- **Form Handling**: Integrates React Hook Form with Zod validation for type-safe form management

The frontend follows a page-based architecture with dedicated routes for each service (print, photocopy, QR upload, payment) and implements a step-based workflow with visual progress indicators.

### Backend Architecture
The backend uses **Express.js** with TypeScript in an ESM (ES Modules) configuration. Key architectural patterns include:

- **API Design**: RESTful API endpoints following standard HTTP conventions
- **Database Layer**: Utilizes Drizzle ORM for type-safe database operations with PostgreSQL
- **Storage Abstraction**: Implements an interface-based storage layer (`IStorage`) with an in-memory implementation for development
- **File Upload**: Integrates Multer for handling file uploads with size and type restrictions
- **Request Logging**: Custom middleware for API request/response logging and performance monitoring

### Data Storage Solutions
The application uses **PostgreSQL** as the primary database with **Drizzle ORM** for schema management and queries. The database schema includes:

- **Users**: Authentication and user management
- **Print Jobs**: Core printing job data with status tracking
- **Upload Sessions**: Temporary sessions for QR code-based uploads
- **Uploaded Files**: File metadata and storage paths
- **Payments**: Payment processing and transaction records

Schema migrations are managed through Drizzle Kit with proper versioning and rollback capabilities.

### Authentication and Authorization
Currently implements a basic user model structure. The system is designed to support session-based authentication for kiosk operations, with user identification primarily for job tracking rather than complex permission systems.

### Development and Build Process
- **Development**: Uses Vite for fast development server with HMR (Hot Module Replacement)
- **Build Process**: Employs esbuild for backend bundling and Vite for frontend optimization
- **Type Safety**: Full TypeScript integration across frontend, backend, and shared schema definitions
- **Development Tools**: Integrates Replit-specific tooling for cloud-based development

## External Dependencies

### Database Services
- **Neon Database**: PostgreSQL-compatible serverless database (`@neondatabase/serverless`)
- **Drizzle ORM**: Type-safe database toolkit with PostgreSQL dialect support

### Payment Processing
The system is architected to support payment integration, with placeholder implementations for digital wallet and coin-based payments common in kiosk environments.

### File Storage
- **Local File System**: Currently uses local file storage with Multer for upload handling
- **QR Code Generation**: Integrates with external QR code generation API (`api.qrserver.com`) for creating upload session codes

### UI and Component Libraries
- **Radix UI**: Comprehensive set of accessible UI primitives for complex components
- **Lucide React**: Modern icon library with consistent design
- **Tailwind CSS**: Utility-first CSS framework for rapid UI development
- **Class Variance Authority**: Type-safe variant-based component styling

### Development and Tooling
- **Vite**: Fast build tool and development server
- **esbuild**: High-performance JavaScript bundler for production builds
- **React Query**: Server state management and caching
- **React Hook Form**: Performant form library with minimal re-renders
- **Zod**: TypeScript-first schema validation library

The architecture supports horizontal scaling through its modular design and can be extended to integrate with professional printing hardware and enterprise payment systems.