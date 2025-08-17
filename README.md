# Urban Company Booking Management System

A real-time service appointment scheduling system built with NestJS backend and React frontend.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### Installation

1. **Clone and install dependencies:**
```bash
npm run install-all
```

2. **Set up PostgreSQL database:**
```bash
# Create database
createdb booking_management_system

# Run migrations (after backend setup)
cd backend && npm run migration:run
```

3. **Configure environment variables:**
```bash
# Backend environment
cp backend/.env.example backend/.env

# Frontend environment  
cp frontend/.env.local.example frontend/.env.local
```

4. **Start development servers:**
```bash
npm run dev
```

This will start:
- Backend API server on http://localhost:3001
- Frontend React app on http://localhost:3000

## 🏗️ Architecture

### Backend (NestJS + TypeScript)
- **Factory Pattern**: Service factory for different provider types
- **Concurrency Control**: Database transactions with row-level locking
- **Real-time Updates**: WebSocket connections for live availability
- **API Layer**: RESTful endpoints with comprehensive error handling

### Frontend (React + TypeScript)
- **Component Optimization**: Memoized components to minimize re-renders
- **State Management**: Context API for booking flow state
- **Real-time UI**: Live updates without page refresh
- **User Experience**: Intuitive multi-step booking flow

### Database (PostgreSQL)
- **Optimized Schema**: Efficient indexing for slot queries
- **Referential Integrity**: Proper foreign key relationships
- **Concurrency Support**: Row-level locking for booking operations

## 📁 Project Structure

```
├── backend/                # NestJS API server
│   ├── src/
│   │   ├── entities/      # TypeORM entities
│   │   ├── services/      # Business logic
│   │   ├── controllers/   # API endpoints
│   │   └── modules/       # Feature modules
│   ├── migrations/        # Database migrations
│   └── test/             # Backend tests
├── frontend/              # React client application
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── hooks/        # Custom hooks
│   │   ├── contexts/     # State management
│   │   └── pages/        # Route components
│   └── public/           # Static assets
└── docs/                 # Documentation
```

## 🔧 Development

### Backend Development
```bash
cd backend
npm run start:dev    # Start in watch mode
npm run test        # Run tests
npm run lint        # Lint code
```

### Frontend Development
```bash
cd frontend
npm run dev         # Start development server
npm run test        # Run tests
npm run lint        # Lint code
```

### Database Operations
```bash
cd backend
npm run migration:generate -- --name MigrationName
npm run migration:run
npm run migration:revert
```

## 🧪 Testing

```bash
# Run all tests
npm run test

# Run specific tests
npm run test:backend
npm run test:frontend
```

## 📦 Production Build

```bash
npm run build
```

## 🔍 Key Features

- **Real-time Slot Availability**: Live updates when slots become unavailable
- **Concurrency Protection**: Prevents double-bookings with database-level locking
- **Factory Pattern Implementation**: Extensible service architecture for different provider types
- **Optimized Performance**: Memoized React components and efficient database queries
- **Comprehensive Error Handling**: Graceful handling of conflicts and network issues
- **Multi-step Booking Flow**: Intuitive user experience with progress indicators

## 🛠️ Technology Stack

### Backend
- **Framework**: NestJS
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: TypeORM
- **Real-time**: WebSocket
- **Testing**: Jest
- **Validation**: class-validator

### Frontend
- **Framework**: React
- **Language**: TypeScript
- **Styling**: CSS Modules / Styled Components
- **State Management**: Context API
- **HTTP Client**: Axios
- **Testing**: Jest + React Testing Library

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Add tests
4. Run linting and tests
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details
