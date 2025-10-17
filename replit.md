# PlotCRM - Real Estate CRM Platform

## Overview
PlotCRM is a comprehensive cloud-based CRM solution designed specifically for real estate plot-selling companies. The platform enables efficient management of leads, plots, bookings, payments, and customers with a modern, professional interface.

## Tech Stack
- **Frontend**: React with TypeScript, Tailwind CSS, shadcn/ui components
- **Backend**: Node.js, Express.js
- **Database**: MongoDB Atlas (cloud-hosted)
- **Authentication**: JWT-based with bcrypt password hashing
- **File Uploads**: Multer for KYC document management
- **Charts**: Recharts for data visualization
- **State Management**: TanStack Query (React Query)

## Architecture

### Frontend Structure
- **Contexts**: AuthContext for user authentication, ThemeContext for dark/light mode
- **Pages**: Login, Register, Dashboard, Leads, Plots, Bookings, Payments, Customers, Reports
- **Components**: Reusable UI components from shadcn/ui, AppSidebar for navigation
- **Routing**: Wouter for client-side routing with protected routes

### Backend Structure (To be implemented)
- **Models**: User, Lead, Project, Plot, Booking, Payment, Customer
- **Routes**: Authentication, CRUD operations for all entities
- **Middleware**: JWT authentication, role-based access control
- **Controllers**: Business logic for each module

## Features Implemented (Frontend)

### Authentication System
- ✅ User registration with role selection (admin, sales-executive, accountant)
- ✅ Login with JWT token management
- ✅ Forgot password flow
- ✅ Protected routes with automatic redirection
- ✅ Persistent session with localStorage

### Dashboard
- ✅ Overview statistics: Total Leads, Plots, Sales, Revenue
- ✅ Trend indicators with percentage changes
- ✅ Sales trend chart (Bar chart)
- ✅ Lead conversion funnel (Pie chart)
- ✅ Recent activity timeline

### Lead Management
- ✅ Create, read, update, delete leads
- ✅ Status workflow: New → Contacted → Site Visit → Negotiation → Closed
- ✅ Lead assignment to users
- ✅ Color-coded status badges
- ✅ Contact information display with icons
- ✅ Empty state with call-to-action

### Plot Management
- ✅ Project creation and management
- ✅ Plot creation with project association
- ✅ Plot details: number, size, facing, price, status
- ✅ Status tracking: Available, Booked, Sold
- ✅ Project-wise plot filtering
- ✅ Grid and list views with tabs
- ✅ Project statistics (total plots, available plots)

### Booking Module
- ✅ Create bookings linking customer, plot, and project
- ✅ Booking and total amount tracking
- ✅ Available plots filtering per project
- ✅ Booking status management
- ✅ Comprehensive booking table with related data

### Payment Tracking
- ✅ Record payments against bookings
- ✅ Payment method selection
- ✅ Payment history with transaction details
- ✅ Summary cards: Total collected, This month, Total transactions
- ✅ Progress bars showing payment completion percentage

### Customer Management
- ✅ Customer information storage
- ✅ KYC details: Aadhaar and PAN
- ✅ Document upload support (schema ready)
- ✅ Contact information management
- ✅ Customer list with avatar initials

### Reports Module
- ✅ Sales reports with filtering
- ✅ Plots reports by status and project
- ✅ Leads reports with status tracking
- ✅ Export functionality (button ready)
- ✅ Dynamic report type selection

### UI/UX Features
- ✅ Dark mode support with persistent preference
- ✅ Responsive design for mobile and desktop
- ✅ Professional color scheme (blue primary, status-based colors)
- ✅ Sidebar navigation with collapsible menu
- ✅ Toast notifications for user feedback
- ✅ Loading states and skeleton screens
- ✅ Empty states with helpful messages
- ✅ Form validation with Zod schemas
- ✅ Data tables with sorting and actions
- ✅ Modal dialogs for create/edit operations

## Database Schema

### Users
- id, name, email, password (hashed), role, createdAt

### Leads
- id, name, phone, email, source, status, notes, assignedTo, createdAt, updatedAt

### Projects
- id, name, location, layoutImage, description, createdAt

### Plots
- id, projectId, plotNumber, size, facing, price, status, createdAt

### Customers
- id, name, phone, email, address, aadhaar, pan, aadhaarDoc, panDoc, createdAt

### Bookings
- id, customerId, plotId, projectId, bookingAmount, totalAmount, status, bookingDate, createdBy, createdAt

### Payments
- id, bookingId, amount, paymentDate, paymentMethod, notes, createdBy, createdAt

## Design System

### Colors
- **Primary**: Professional blue (211 85% 45%) - trust and stability
- **Success**: Green (142 71% 45%) - confirmations
- **Warning**: Orange/Amber (38 92% 50%) - pending items
- **Error**: Red (0 84% 60%) - failures
- **Status Colors**: Blue (New), Purple (Contacted), Orange (Site Visit), Amber (Negotiation), Green (Closed)

### Typography
- **Font**: Inter for UI, JetBrains Mono for code/numbers
- **Hierarchy**: 3xl page titles, xl section headers, lg card headers, base body text

### Components
- shadcn/ui components for consistency
- Custom stat cards for dashboard metrics
- Data tables with zebra striping
- Badge components for status indicators
- Avatar components with fallback initials
- Progress bars for payment tracking
- Form components with validation

## Environment Variables Required
- `JWT_SECRET`: Secret key for JWT token signing
- `MONGO_URI`: MongoDB Atlas connection string (provided by user)

## Next Steps (Backend Implementation)
1. Install required packages: mongoose, jsonwebtoken, bcrypt, multer, cors
2. Connect to MongoDB Atlas using provided URI
3. Implement all API endpoints for authentication and CRUD operations
4. Add JWT middleware for protected routes
5. Implement role-based access control
6. Add file upload handling for KYC documents
7. Implement dashboard statistics calculations
8. Add report generation logic with filtering

## User Roles & Permissions
- **Admin**: Full access to all modules
- **Sales Executive**: Lead management, bookings, customer management
- **Accountant**: Payment tracking, financial reports

## Recent Changes
- Initial frontend implementation complete
- All pages created with professional UI
- Authentication flow implemented
- Data schemas defined with Drizzle ORM
- Dark mode support added
- Responsive design implemented across all modules
