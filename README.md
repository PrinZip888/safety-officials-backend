# Safety Officials Backend

A NestJS backend application with TypeORM and PostgreSQL.

## Project Structure

```
safety-officials-backend/
├── src/
│   ├── common/                 # Shared utilities
│   │   ├── decorators/         # Custom decorators
│   │   ├── dto/                # Shared DTOs (e.g., pagination)
│   │   ├── filters/            # Exception filters
│   │   ├── guards/             # Auth guards
│   │   ├── interceptors/       # Request/response interceptors
│   │   └── pipes/              # Validation pipes
│   ├── config/                 # Configuration files
│   │   ├── app.config.ts       # App configuration
│   │   └── database.config.ts  # Database/TypeORM configuration
│   ├── database/               # Database module
│   │   ├── migrations/         # TypeORM migrations
│   │   └── database.module.ts  # Database module setup
│   ├── modules/                # Feature modules
│   │   └── example/            # Example module template
│   │       ├── dto/            # Data transfer objects
│   │       ├── entities/       # TypeORM entities
│   │       ├── example.controller.ts
│   │       ├── example.module.ts
│   │       └── example.service.ts
│   ├── app.controller.ts       # Main app controller
│   ├── app.module.ts           # Root module
│   ├── app.service.ts          # Main app service
│   └── main.ts                 # Application entry point
├── test/                       # E2E tests
├── .eslintrc.js                # ESLint configuration
├── .gitignore                  # Git ignore file
├── .prettierrc                 # Prettier configuration
├── nest-cli.json               # NestJS CLI configuration
├── package.json                # NPM dependencies
├── tsconfig.json               # TypeScript configuration
└── tsconfig.build.json         # Build-specific TS config
```

## Prerequisites

- Node.js 18+ 
- PostgreSQL 14+
- npm or yarn

## Installation

1. Install dependencies:

```bash
cd safety-officials-backend
npm install
```

2. Set up environment variables:

```bash
# Create .env file from example
cp .env.example .env

# Edit .env with your database credentials
```

3. Create PostgreSQL database:

```sql
CREATE DATABASE safety_officials;
```

## Running the Application

```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod

# Debug mode
npm run start:debug
```

The API will be available at `http://localhost:3000/api`

## Database Migrations

```bash
# Generate a new migration
npm run migration:generate -- src/database/migrations/MigrationName

# Run pending migrations
npm run migration:run

# Revert the last migration
npm run migration:revert
```

## Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## API Endpoints

### Health Check
- `GET /api/health` - Returns application health status

### Example Module (Template)
- `GET /api/examples` - List all examples (paginated)
- `GET /api/examples/:id` - Get example by ID
- `POST /api/examples` - Create new example
- `PATCH /api/examples/:id` - Update example
- `DELETE /api/examples/:id` - Delete example

## Creating New Modules

Use the example module as a template:

```bash
# Copy the example module structure
cp -r src/modules/example src/modules/your-module

# Rename files and update imports
# Then import the module in app.module.ts
```

Or use NestJS CLI:

```bash
nest g module modules/your-module
nest g controller modules/your-module
nest g service modules/your-module
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment (development/production) | development |
| `PORT` | Application port | 3000 |
| `DB_HOST` | PostgreSQL host | localhost |
| `DB_PORT` | PostgreSQL port | 5432 |
| `DB_USERNAME` | Database username | postgres |
| `DB_PASSWORD` | Database password | - |
| `DB_DATABASE` | Database name | safety_officials |
| `DB_SYNCHRONIZE` | Auto-sync schema (dev only) | false |
| `DB_LOGGING` | Enable query logging | false |

## License

UNLICENSED

