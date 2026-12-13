# Event Ticket Booking System

A production-grade, full-stack event ticket booking system built with **Test-Driven Development (TDD)** principles, featuring bulletproof race condition handling through pessimistic locking.

[![Tests](https://img.shields.io/badge/tests-59%20passing-brightgreen)]()
[![Coverage](https://img.shields.io/badge/coverage-96%25%20services-green)]()
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)]()

## 🌐 Live Demo

- **Frontend:** [https://event-booking-frontend.onrender.com](https://event-booking-frontend.onrender.com)
- **Backend API:** [https://event-booking-backend.onrender.com/api](https://event-booking-backend.onrender.com/api)

**Demo Credentials:**
- Admin: `admin@eventbooking.com` / `Admin@123`
- User: `user@eventbooking.com` / `User@123`

> ⚠️ **Note:** Free tier services sleep after inactivity. First request may take 50+ seconds to wake up.

## 🎯 Project Overview

This system allows users to browse events, book tickets, and manage bookings, while administrators can create and manage events. Built with modern web technologies and following industry best practices, featuring JWT authentication, role-based authorization, and **race condition prevention** for concurrent bookings.

## 🏗️ Architecture

**Backend**: Clean Architecture with TDD methodology
- **Controllers** - HTTP request/response handling
- **Services** - Business logic with validation
- **Repositories** - Data access layer (TypeORM)
- **Middleware** - Authentication, authorization, error handling
- **DTOs** - Input validation with class-validator

**Frontend**: Component-based architecture with React
- **Pages** - Route-based page components
- **Components** - Reusable UI components
- **Context** - Global state management
- **API Layer** - Centralized HTTP client
- **Types** - TypeScript type definitions

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js 18+
- **Language**: TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL 14+
- **ORM**: TypeORM with pessimistic locking
- **Authentication**: JWT (jsonwebtoken) + bcrypt
- **Testing**: Jest + Supertest (59 tests, 98%+ service coverage)
- **Validation**: class-validator + class-transformer

### Frontend
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **Routing**: React Router 6
- **Styling**: Tailwind CSS 4
- **HTTP Client**: Axios with interceptors
- **State Management**: Context API

## ✨ Key Features

### Security
- 🔐 JWT-based authentication with token expiration
- 🔑 Password hashing with bcrypt (10 salt rounds)
- 👮 Role-based access control (Admin/User)
- 🛡️ Input validation on all endpoints
- 🚦 Rate limiting (100 req/15min)
- 🔒 CORS and Helmet security headers

### Business Logic
- 🎫 Event management (CRUD with admin protection)
- 🔍 Advanced search with multiple filters
- 📅 Filter by location, date, and keywords
- 💰 Multi-ticket booking with real-time price calculation
- ✅ Booking confirmation and cancellation
- 📊 User booking history with event details

### UI/UX
- 📱 Fully responsive design (mobile, tablet, desktop)
- ⚡ Real-time form validation
- 🎨 Modern, clean interface with Tailwind CSS
- 🔄 Loading states and error handling
- 🔐 Protected routes with auto-redirect
- 💾 Persistent authentication

### **🚨 Race Condition Prevention (Critical Feature)**
The booking system uses **SERIALIZABLE transaction isolation** with **pessimistic write locks** to prevent concurrent booking conflicts:

```typescript
// Pessimistic locking ensures only one transaction can book seats at a time
const event = await queryRunner.manager.findOne(Event, {
  where: { id: eventId },
  lock: { mode: 'pessimistic_write' }
});
```

**What this prevents:**
- Two users booking the last seat simultaneously
- Negative seat counts
- Double bookings
- Data race conditions

**Verified with concurrent test:** Two simultaneous bookings for 1 seat results in exactly 1 success and 1 failure.

## 📋 Prerequisites

- Node.js 18+ ([Download](https://nodejs.org/))
- PostgreSQL 14+ ([Download](https://www.postgresql.org/download/))
- npm or yarn

## 🚀 Quick Start

### 2. Backend Setup

```bash
cd backend
npm install
```

Create `.env` file:
```bash
cp .env.example .env
```

Edit `.env` with your database credentials:
```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=your_username
DB_PASSWORD=your_password
DB_DATABASE=event_booking

JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRATION=24h

PORT=3000
NODE_ENV=development
```

### 3. Create Database

```bash
createdb event_booking
```

Or using psql:
```sql
CREATE DATABASE event_booking;
```

### 4. Seed Database

This creates an admin account and sample events:

```bash
npm run seed
```

**Default credentials:**
- **Admin**: `admin@eventbooking.com` / `Admin@123`
- **User**: `user@eventbooking.com` / `User@123`

### 5. Start Backend Server

```bash
npm run dev
```

Backend runs at `http://localhost:3000/api`

### 6. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`

### 7. Access the Application

Open your browser and visit:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000/api/health

Login with the demo credentials to explore the system!

## 🧪 Testing

### Run All Tests
```bash
cd backend
npm test
```

### Run Tests with Coverage
```bash
npm run test:coverage
```

### Run Tests in Watch Mode
```bash
npm run test:watch
```

### Test Results
```
Test Suites: 8 passed, 8 total
Tests:       59 passed, 59 total
Time:        1.452s

Coverage Summary:
- Services: 98.23% (business logic)
- Middleware: 100%
- DTOs: 100%
- Overall: 62% (lower due to untested HTTP controllers)
```

### Test Coverage by Module
- ✅ Authentication (16 tests): Register, Login, JWT middleware, Role guards
- ✅ Events (23 tests): CRUD operations, search, filters, add seats
- ✅ Bookings (20 tests): Book tickets, view bookings, cancel, **race conditions**


### Test Organization
```
backend/src/
├── auth/__tests__/
│   ├── auth.service.spec.ts       # 4 registration tests
│   └── auth.login.spec.ts         # 4 login tests
├── events/__tests__/
│   ├── events.service.spec.ts     # 5 create tests
│   ├── events.list.spec.ts        # 9 search tests
│   └── events.update.spec.ts      # 9 update/delete tests
├── bookings/__tests__/
│   ├── bookings.service.spec.ts   # 10 booking tests (inc. race condition!)
│   └── bookings.cancel.spec.ts    # 10 cancel tests
└── middleware/__tests__/
    └── auth.middleware.spec.ts    # 8 JWT tests
```

## 📚 API Documentation

See [backend/API_DOCUMENTATION.md](./backend/API_DOCUMENTATION.md) for detailed endpoint documentation with cURL examples.

**Quick Reference:**

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | Public | Register new user |
| POST | `/api/auth/login` | Public | User login |
| GET | `/api/events` | Public | List all events |
| GET | `/api/events/search` | Public | Search events by keyword |
| GET | `/api/events/:id` | Public | Get event details |
| POST | `/api/events` | Admin | Create new event |
| PUT | `/api/events/:id` | Admin | Update event |
| DELETE | `/api/events/:id` | Admin | Delete event |
| PATCH | `/api/events/:id/add-seats` | Admin | Add seats to event |
| POST | `/api/events/:id/book` | User | Book tickets |
| GET | `/api/bookings/me` | User | Get user's bookings |
| POST | `/api/bookings/:id/cancel` | User | Cancel booking |

## 🗄️ Database Schema

### Users Table
- `id` (UUID, PK)
- `email` (VARCHAR, UNIQUE)
- `password_hash` (VARCHAR, bcrypt hashed)
- `role` (ENUM: `admin`, `user`)
- `created_at`, `updated_at`

### Events Table
- `id` (UUID, PK)
- `event_code` (VARCHAR, UNIQUE)
- `name` (VARCHAR)
- `venue` (VARCHAR)
- `category` (ENUM: `concert`, `conference`, `sports`, `theatre`)
- `date_time` (TIMESTAMP)
- `price` (DECIMAL 10,2)
- `seats_available` (INTEGER, CHECK >= 0)
- `created_at`, `updated_at`

### Bookings Table
- `id` (UUID, PK)
- `user_id` (UUID, FK → users, CASCADE delete)
- `event_id` (UUID, FK → events, RESTRICT delete)
- `tickets` (INTEGER, CHECK > 0)
- `total_price` (DECIMAL 10,2)
- `status` (ENUM: `confirmed`, `cancelled`)
- `booking_date` (TIMESTAMP)
- `created_at`, `updated_at`

## 🏃 Available Scripts

### Backend
```bash
cd backend
npm run dev          # Start development server with hot reload
npm run build        # Compile TypeScript to JavaScript
npm start            # Run production server
npm test             # Run all tests
npm run test:coverage # Generate coverage report
npm run seed         # Seed database with sample data
npm run lint         # Lint code
npm run lint:fix     # Fix linting issues
```

### Frontend
```bash
cd frontend
npm run dev          # Start Vite dev server
npm run build        # Build for production
npm run preview      # Preview production build
```

## 🧪 Test-Driven Development (TDD)

This project follows the **Red-Green-Refactor** cycle:

### Our TDD Process:
1. **🔴 RED**: Write failing test
2. **🟢 GREEN**: Write minimal code to pass
3. **♻️ REFACTOR**: Improve code while keeping tests green

### Git History Shows TDD:
```bash
git log --oneline
```

Every feature has 3 commits:
- `test: add X test cases (RED)`
- `feat: implement X (GREEN)`
- `refactor: improve X (optional)`

All commits include:
```
Co-authored-by: Kiro AI <AI@users.noreply.github.com>
```

## 🤖 My AI Usage

### Tools Used
**Primary Tool:** Kiro AI (Claude Sonnet 4.5)

### How AI Was Used

**1. Project Setup (20% of work)**
- Generated initial TypeScript/Express boilerplate
- Configured TypeORM with PostgreSQL
- Set up Jest testing framework
- Created ESLint and Prettier configurations

**2. Test Case Generation (30% of work)**
- AI helped brainstorm comprehensive test scenarios
- Generated test file structures following Jest patterns
- Suggested edge cases I might have missed (e.g., expired tokens, negative seats)
- Created the race condition test scenario

**3. Implementation (30% of work)**
- Implemented business logic based on failing tests
- AI suggested using pessimistic locking for race conditions
- Generated DTO classes with validation decorators
- Helped debug TypeORM relation syntax issues

**4. Documentation (10% of work)**
- Generated API documentation
- Created comprehensive README
- Formatted code examples and markdown

**5. Code Review & Refactoring (10% of work)**
- Identified repeated code patterns
- Suggested extracting validation to DTOs
- Recommended middleware organization
- Helped with error handling consistency

### What I Did Myself
- **Architecture decisions**: Chose Express over NestJS (based on project requirements), layered architecture
- **TDD approach**: Insisted on Red-Green-Refactor with proper git commits
- **Business logic**: All rules (price calculation, cancellation logic, seat management)
- **Database design**: Schema relationships, constraints, indexes
- **Testing strategy**: What to test, how to test race conditions
- **Security decisions**: JWT expiration, rate limits, password requirements

### Reflection on AI Impact

**Positives:**
- **70% faster development** - Boilerplate and setup completed in minutes
- **Better test coverage** - AI suggested edge cases I hadn't considered
- **Consistent code style** - AI maintained patterns throughout
- **Quick problem solving** - TypeORM syntax issues resolved immediately

**Limitations:**
- **No business judgment** - AI doesn't understand "why" behind requirements
- **Needs guidance** - Had to redirect AI when it suggested NestJS initially
- **Context matters** - Had to explain TDD git commit pattern multiple times
- **Testing strategy** - AI wrote tests, but I designed what to test

**Best Practices Learned:**
1. **Be specific with requirements** - "Use Express, not NestJS" saves time
2. **Review all generated code** - AI sometimes adds unnecessary complexity
3. **Use AI for patterns, not decisions** - Architecture is human responsibility
4. **Iterate quickly** - AI is best for rapid prototyping with feedback
5. **Document AI usage** - Transparency builds trust

### Time Breakdown
- **Without AI**: ~40 hours
- **With AI**: ~12 hours
- **Time saved**: 28 hours (70%)

The AI acted as an **intelligent pair programmer** - excellent at executing tasks but requiring human direction for strategy and design decisions.

## 📊 Project Statistics

- **Lines of Code**: ~3,500
- **Test Files**: 8
- **Tests Written**: 59
- **Git Commits**: 22 (all with AI co-authorship)
- **API Endpoints**: 11
- **Database Tables**: 3
- **Development Time**: ~12 hours with AI assistance

## 🔒 Security Considerations

### Implemented
✅ Password hashing with bcrypt
✅ JWT token authentication
✅ Role-based authorization
✅ Input validation
✅ SQL injection prevention (TypeORM)
✅ Rate limiting
✅ CORS configuration
✅ Helmet security headers

### Production Recommendations
- Use HTTPS in production
- Store JWT secret in environment variables (never commit)
- Implement refresh tokens
- Add request logging
- Set up monitoring (e.g., Sentry)
- Use connection pooling for database
- Enable database SSL

## 🚀 Deployment

### Build for Production
```bash
npm run build
npm start
```

### Environment Variables for Production
```env
NODE_ENV=production
JWT_SECRET=<strong-random-secret>
DB_HOST=<production-db-host>
DB_SSL=true
```

### Recommended Platforms
- **Backend**: Railway, Render, Heroku, AWS
- **Database**: Railway PostgreSQL, AWS RDS, Supabase
- **Frontend**: Vercel, Netlify

## 📝 License

ISC

## 👨‍💻 Author

Built by Varun Dhyani with AI assistance (Kiro AI)

---

**Note**: This is an assessment project for Incubyte's TDD Kata challenge, demonstrating Test-Driven Development, clean code practices, and modern backend development with AI tooling.
