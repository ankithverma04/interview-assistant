# Overview

This is a Technical Interview Assistant application built with a modern full-stack architecture. The system provides an AI-powered platform for conducting mock technical interviews with features including user authentication, voice-to-text capabilities, real-time interview sessions, and comprehensive feedback analysis. The application uses React with TypeScript for the frontend, Express.js for the backend, and PostgreSQL with Drizzle ORM for data persistence.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for build tooling
- **UI Library**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design system and dark/light theme support
- **State Management**: TanStack Query (React Query) for server state and custom React Context for client state
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation schemas

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Authentication**: Custom Passport.js implementation with local strategy using scrypt for password hashing
- **Session Management**: Express sessions with PostgreSQL storage via connect-pg-simple
- **API Design**: RESTful endpoints with JSON responses and proper error handling middleware

## Database Design
- **Database**: PostgreSQL with Neon serverless connection
- **ORM**: Drizzle ORM with type-safe schema definitions
- **Schema Structure**:
  - Users table with email verification workflow
  - OTP codes for email verification with expiration
  - Questions categorized by difficulty and type
  - Interview sessions with status tracking
  - Session answers supporting both text and voice input
  - Feedback system with scoring and recommendations

## Authentication Flow
- **Registration**: Email/username/password with OTP verification via email
- **Login**: Username or email with password authentication
- **Session Security**: Server-side sessions with secure cookie handling
- **Route Protection**: Protected routes with automatic redirect to auth page

## Voice Integration
- **Speech-to-Text**: Browser Web Speech API with fallback to server-side processing
- **Audio Recording**: MediaRecorder API for capturing user responses
- **Real-time Transcription**: Live conversion of speech to text during interview sessions

# External Dependencies

## Core Framework Dependencies
- **React Ecosystem**: React 18, React DOM, React Hook Form, TanStack Query
- **TypeScript**: Full TypeScript support across client and server
- **Vite**: Development server and build tooling with hot module replacement

## UI and Styling
- **Shadcn/ui**: Component library built on Radix UI primitives
- **Radix UI**: Accessible component primitives (dialogs, dropdowns, forms, etc.)
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens
- **Lucide React**: Icon library for consistent iconography

## Backend Services
- **Express.js**: Web application framework with middleware support
- **Passport.js**: Authentication middleware with local strategy
- **Nodemailer**: Email service for OTP delivery and notifications
- **BCrypt**: Password hashing and comparison utilities

## Database and ORM
- **Neon Database**: Serverless PostgreSQL hosting
- **Drizzle ORM**: Type-safe database toolkit with migration support
- **Drizzle Kit**: CLI tools for schema management and migrations

## Development Tools
- **Replit Integration**: Vite plugins for Replit development environment
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind and Autoprefixer

## Validation and Type Safety
- **Zod**: Runtime type validation for API requests and form data
- **Shared Schema**: Common type definitions between client and server
- **TypeScript**: Compile-time type checking across the entire stack