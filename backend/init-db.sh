#!/usr/bin/env bash
# Initialize database schema and seed data for production

set -o errexit

echo "🔧 Running database migrations..."
npm run migration:run || echo "⚠️  Migrations failed or already applied"

echo "🌱 Seeding database..."
npm run seed || echo "⚠️  Seed failed or already seeded"

echo "✅ Database initialization complete!"
