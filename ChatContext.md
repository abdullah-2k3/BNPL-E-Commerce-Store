# BNPL E-Commerce Store - Project Context

This document contains essential context about the BNPL E-Commerce Store project structure, architecture, and implementation details. Use this information to provide context to AI models when working with this codebase.

## Project Structure and Setup

The project is a MERN stack application:
- Frontend (React): Runs on port 3000
- Backend (Node/Express): Runs on port 8000
- Key dependencies documented in README.md
- Setup requires npm install and environment configuration

## Frontend Architecture

### Tech Stack
- React 18.3.1 with React Router 6.27.0
- Bootstrap 5.3.3 and React Bootstrap 2.10.9
- Chart.js 4.4.7 for analytics
- Axios 1.7.9 for API calls

### Key Features
- Customer/Vendor dashboards
- BNPL payment system
- Real-time chat support
- Analytics and reporting
- Responsive design
- Role-based access control

### Code Quality Standards
- ESLint is configured with strict rules
- Common warnings about React hooks dependencies
- Unused variables should be cleaned up
- Console logs should be removed before committing
- Environment variables must be properly configured

## Database Structure

MongoDB Atlas Database Structure:
Collections:
- Users: User authentication and profiles
- Products: Product listings and details
- Cart: Shopping cart items
- Customer Orders: Order tracking for customers
- Vendor Orders: Order management for vendors
- Search History: User search patterns

Access via MongoDB Compass using connection string from config.env

### Database Details
- Hosted on MongoDB Atlas (Cloud)
- Free tier cluster (Cluster0)
- 512MB storage limit
- Shared RAM and vCPU resources
- Basic backup features

## Security Considerations

1. Environment Variables
   - Sensitive credentials in config.env
   - Database connection strings
   - API keys
   - JWT secrets

2. Authentication
   - JWT-based authentication
   - Role-based access control
   - Session management

3. Data Protection
   - Password hashing
   - Secure file uploads
   - Input validation
   - XSS protection

## Development Workflow

1. Backend Development
   - Node.js/Express server
   - RESTful API endpoints
   - MongoDB integration
   - Real-time features with Socket.IO

2. Frontend Development
   - React components
   - State management
   - API integration
   - Responsive UI

3. Testing
   - Unit tests with Jest
   - Integration tests
   - End-to-end testing

## Common Issues and Solutions

1. Frontend Linting Issues
   - React Hook dependency warnings
   - Unused variable declarations
   - Deprecated webpack options

2. Backend Configuration
   - Environment variable setup
   - Database connection issues
   - CORS configuration
   - File upload limits

## Project Setup Instructions

1. Backend Setup
```bash
cd backend
npm install
# Configure config.env
npm run dev
```

2. Frontend Setup
```bash
cd frontend
npm install
npm start
```

3. Database Connection
   - Use MongoDB Compass
   - Connect using the connection string from config.env
   - Monitor database usage and performance

## Additional Notes

1. Performance Considerations
   - Code splitting
   - Image optimization
   - Database indexing
   - Caching strategies

2. Scalability
   - MongoDB Atlas limitations
   - Frontend optimization
   - Backend resource management

3. Maintenance
   - Regular dependency updates
   - Security patches
   - Code quality monitoring
   - Performance optimization

This context file should be updated as the project evolves to maintain accurate documentation for AI assistance.
