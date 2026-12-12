# Event Ticket Booking System

A production-grade, full-stack event ticket booking system built with **Test-Driven Development (TDD)** principles, featuring bulletproof race condition handling through pessimistic locking.

[![Tests](https://img.shields.io/badge/tests-59%20passing-brightgreen)]()
[![Coverage](https://img.shields.io/badge/coverage-96%25%20services-green)]()
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)]()

## 🎯 Project Overview

This system allows users to browse events, book tickets, and manage bookings, while administrators can create and manage events. The backend implements critical production features like JWT authentication, role-based authorization, and **race condition prevention** to ensure data integrity during concurrent bookings.

## 🏗️ Architecture

Built following **SOLID principles** and **Clean Architecture**:
- **Controllers** - HTTP request/response handling
- **Services** - Business logic with validation
- **Repositories** - Data access layer (TypeORM)
- **Middleware** - Authentication, authorization, error handling
- **DTOs** - Input validation with class-validator

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js 18+
- **Language**: TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL 14+
- **ORM**: TypeORM with pessimistic locking
- **Authentication**: JWT (jsonwebtoken) + bcrypt
- **Testing**: Jest + Supertest
- **Validation**: class-validator + class-transformer

### Frontend (Coming Soon)
- React + TypeScript + Vite
- Tailwind CSS
- React Query
- React Hook Form + Zod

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
- 📅 Automatic past event detection
- 💰 Price calculation at booking time
- ✅ Booking confirmation and cancellation
- 📊 User booking history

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

## 🚀 Setup Instructions

### 1. Clone Repository

```bash
git clone https://github.com/Varundhyani69/Incubyte.git
cd Incubyte/backend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment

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

### 4. Create Database

```bash
createdb event_booking
```

Or using psql:
```sql
CREATE DATABASE event_booking;
```

### 5. Seed Database (Optional but Recommended)

This creates an admin account and sample events:

```bash
npm run seed
```

**Default credentials:**
- **Admin**: `admin@eventbooking.com` / `Admin@123`
- **User**: `user@eventbooking.com` / `User@123`

### 6. Start Development Server

```bash
npm run dev
```

Server starts at `http://localhost:3000/api`

### 7. Verify Setup

```bash
curl http://localhost:3000/api/health
# Should return: {"status":"ok","timestamp":"..."}
```

## 🧪 Testing

### Run All Tests
```bash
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

Coverage Summary:
- Services: 96%+ (business logic)
- Middleware: 100%
- DTOs: 100%
- Overall: 62% (lower due to untested HTTP controllers)
```

### Test Organization
```
src/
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

See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for detailed endpoint documentation with examples.

**Quick Reference:**

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | Public | Register user |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/events` | Public | List events |
| GET | `/api/events/search` | Public | Search events |
| POST | `/api/events` | Admin | Create event |
| PUT | `/api/events/:id` | Admin | Update event |
| DELETE | `/api/events/:id` | Admin | Delete event |
| POST | `/api/events/:id/add-seats` | Admin | Add seats |
| POST | `/api/events/:id/book` | User | Book tickets |
| GET | `/api/bookings/me` | User | My bookings |
| POST | `/api/bookings/:id/cancel` | User | Cancel booking |

## 🗄️ Database Schema

### Users Table
- `id` (UUID, PK)
- `email` (unique)
- `password_hash`
- `role` (enum: user, admin)
- `created_at`, `updated_at`

### Events Table
- `id` (UUID, PK)
- `event_code` (unique)
- `name`, `venue`, `category`
- `date_time`
- `price` (decimal)
- `seats_available` (integer, CHECK >= 0)
- `created_at`, `updated_at`

### Bookings Table
- `id` (UUID, PK)
- `user_id` (FK → users, CASCADE)
- `event_id` (FK → events, RESTRICT)
- `tickets` (integer, CHECK > 0)
- `total_price` (decimal)
- `status` (enum: confirmed, cancelled)
- `booking_date`
- `created_at`, `updated_at`

**Relationships:**
- User → Bookings (1:N, CASCADE delete)
- Event → Bookings (1:N, RESTRICT delete - can't delete events with bookings)

## 🏃 Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Compile TypeScript to JavaScript
npm start            # Run production server
npm test             # Run tests
npm run test:coverage # Generate coverage report
npm run seed         # Seed database
npm run lint         # Lint code
npm run lint:fix     # Fix linting issues
npm run format       # Format code with Prettier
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
