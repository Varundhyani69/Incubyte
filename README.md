# Event Ticket Booking System

A full-stack event ticket booking system built with Test-Driven Development (TDD) principles.

## Tech Stack

### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: TypeORM
- **Authentication**: JWT (jsonwebtoken)
- **Testing**: Jest + Supertest
- **Validation**: class-validator

### Frontend
- **Framework**: React with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **State Management**: React Query
- **Forms**: React Hook Form
- **Validation**: Zod

## Project Structure

```
├── backend/          # Express.js API
├── frontend/         # React application
└── prompts/          # AI chat history
```

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL (v14 or higher)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create PostgreSQL database:
```bash
createdb event_booking
```

4. Copy environment variables:
```bash
cp .env.example .env
# Edit .env with your database credentials
```

5. Run migrations:
```bash
npm run migration:run
```

6. Seed database (optional):
```bash
npm run seed
```

7. Start development server:
```bash
npm run dev
```

The API will be available at `http://localhost:3000/api`

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Events Endpoints (Protected)
- `GET /api/events` - List all upcoming events
- `GET /api/events/search` - Search events with filters
- `POST /api/events` - Create event (Admin only)
- `PUT /api/events/:id` - Update event (Admin only)
- `DELETE /api/events/:id` - Delete event (Admin only)
- `POST /api/events/:id/add-seats` - Add seats to event (Admin only)

### Bookings Endpoints (Protected)
- `POST /api/events/:id/book` - Book tickets for an event
- `GET /api/bookings/me` - View user's bookings
- `POST /api/bookings/:id/cancel` - Cancel a booking

## Development Approach

This project is built using **Test-Driven Development (TDD)** with the Red-Green-Refactor cycle:

1. **Red**: Write failing tests first
2. **Green**: Write minimal code to pass tests
3. **Refactor**: Improve code while keeping tests green

## My AI Usage

This project was built with assistance from AI tools:

- **Tools Used**: Kiro AI (Claude Sonnet 4.5)
- **How AI Was Used**:
  - Initial project structure and boilerplate setup
  - Writing test cases following TDD principles
  - Implementing business logic with proper error handling
  - Code reviews and refactoring suggestions
  - Documentation generation

**Reflection**: AI assistance significantly accelerated the development process, particularly in:
- Setting up TypeScript configurations and tooling
- Generating comprehensive test cases
- Implementing security best practices (bcrypt, JWT, rate limiting)
- Ensuring consistent code style and patterns

However, all business logic, architectural decisions, and test-driven approach were human-guided. AI served as an intelligent pair programmer, not an autonomous developer.

## License

ISC
