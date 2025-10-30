# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Nx monorepo with NestJS backend (API) and React frontend (Client). The backend implements **CQRS pattern with Event Sourcing**, using TypeORM for PostgreSQL persistence and domain-driven design principles.

## Essential Commands

### Development
```bash
# Run backend only (port 3000)
npx nx serve api

# Run frontend only (port 4200)
npx nx serve client

# Run both in parallel (recommended)
npx nx run-many --target=serve --projects=api,client --parallel

# Production mode (no hot reload)
npx nx serve api --configuration=production  # Backend
npx nx preview client                         # Frontend
```

### Testing
```bash
# Run all tests
npx nx run-many --target=test --all

# Single project
npx nx test api
npx nx test client

# With coverage
npx nx test api --configuration=ci

# E2E tests
npx nx e2e api-e2e
npx nx e2e client-e2e
```

### Building
```bash
# Build for production
npx nx build api    # Output: dist/apps/api/
npx nx build client # Output: dist/apps/client/

# Build all
npx nx run-many --target=build --all
```

### API Code Generation
```bash
# Regenerate RTK Query client from Swagger (backend must be running)
npm run generate-api
```

## Architecture

### Backend (NestJS) - CQRS + DDD Pattern

The API follows **CQRS (Command Query Responsibility Segregation)** with **Domain-Driven Design**:

#### Key Architectural Layers

1. **Domain Layer** (e.g., `User.ts`)
   - Pure domain entities extending `AggregateRoot` from `@nestjs/cqrs`
   - Contains business logic
   - Generates domain events

2. **Application Layer**
   - **Commands**: Write operations (e.g., `CreateUserCommand`)
   - **Queries**: Read operations (e.g., `UserDto`)
   - **Command Handlers**: Execute commands, use factories and repositories
   - **Event Handlers**: React to domain events

3. **Infrastructure Layer** (`db/` folders)
   - **Schemas**: TypeORM entities (e.g., `UserSchema`) - database representation
   - **Repositories**: Separate read/write repositories
   - **Schema Factories**: Transform between domain entities and database schemas

#### Generic Repository Pattern

The codebase uses a generic repository base class:

**`database/entity.repository.ts`**:
- Abstract base for all repositories
- Generic over `TSchema` (database schema) and `TEntity` (domain entity)
- Transforms between domain and persistence layers using `EntitySchemaFactory`

**Important TypeScript Issue**:
When using `findOneBy({ id })` with generic TSchema, TypeScript cannot resolve `FindOptionsWhere<TSchema>` properly. Use `as any` type assertion - this is a known TypeORM limitation with generic repositories and is acceptable:
```typescript
await this.entityRepo.findOneBy({ id } as any);
```

#### CQRS Flow Example (Users Module)

**Write Flow**:
1. Command DTO received (`CreateUserCommandDto`)
2. Command handler invoked (`CreateUserHandler`)
3. Factory creates domain entity with UUID (`UserFactory`)
4. Repository persists to DB (`UserWriteRepository`)
5. Domain event applied (`UserCreatedEvent`)
6. Event handler reacts (`UserCreatedHandler`)

**Repository Pattern**:
- **Write Repositories**: Extend `EntityRepository`, handle creates/updates
- **Read Repositories**: Query operations, return DTOs
- **Schema Factories**: Implement `EntitySchemaFactory` interface

### Database

- **TypeORM** with PostgreSQL
- Configured in `DatabaseModule` using `ConfigService`
- Auto-sync enabled in development, disabled in production
- Entities registered in `all-entities.ts`

**Entity IDs**:
- Use `@PrimaryColumn('uuid')` not `@PrimaryGeneratedColumn('uuid')`
- Generate UUIDs in application layer using `randomUUID()` from Node's crypto module
- This follows DDD principle where domain controls identity

**Environment Variables** (root `.env`):
```
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=guess_number
NODE_ENV=development
```

### Frontend (React + RTK Query)

- **React 19** with **Vite**
- **Redux Toolkit** for state management
- **RTK Query** with auto-generated hooks from Swagger
- Generated API client: `apps/client/src/generated/api.ts`

**After backend API changes**: Run `npm run generate-api` with backend running on port 3000.

### Docker Setup

**Recommended Development Setup (Hot Reload Working)**:
```bash
# Use development compose (PostgreSQL only)
docker-compose -f docker-compose.dev.yml up -d

# Run API locally (hot reload works perfectly)
npx nx serve api
```

**Alternative: Full Docker Development** (No Hot Reload):
```bash
# Run both PostgreSQL and API in Docker
docker-compose up -d

# Or run only PostgreSQL from main compose
docker-compose up -d postgres
```

**Production** (`docker-compose.prod.yml`):
```bash
docker-compose -f docker-compose.prod.yml up -d
```

**Docker Compose Files Explained**:
- `docker-compose.dev.yml` - **Development** (PostgreSQL only) - Recommended for local dev with hot reload
- `docker-compose.yml` - **Full stack** (PostgreSQL + API) - For testing containerized setup, no hot reload
- `docker-compose.prod.yml` - **Production** - Optimized production build

**Important**:
- **Hot reload doesn't work properly in Docker on Windows** due to file system event propagation issues
- **Recommended approach**: Use `docker-compose.dev.yml` + run API locally for hot reload
- When running API in Docker, code changes require container restart: `docker-compose restart api`

## Module Structure Pattern

When creating new features, follow the Users module pattern:

```
users/
├── commands/
│   └── create-user/
│       ├── create-user.command.ts        # Command class
│       ├── create-user.handler.ts        # CommandHandler
│       └── create-user-command.dto.ts    # Input validation (class-validator + Swagger)
├── queries/
│   └── user.dto.ts                       # Output DTO (Swagger decorators)
├── events/
│   ├── user-created.event.ts             # Domain event
│   ├── user-created.handler.ts           # EventHandler
│   └── index.ts                          # Export all handlers
├── db/
│   ├── user.schema.ts                    # TypeORM entity (@Entity decorator)
│   ├── user.schema-factory.ts            # EntitySchemaFactory implementation
│   ├── user-write.repository.ts          # Extends EntityRepository
│   └── user-read.repository.ts           # Query operations
├── User.ts                               # Domain entity (extends AggregateRoot)
├── user.factory.ts                       # EntityFactory, creates aggregates
└── users.module.ts                       # NestJS module (imports CqrsModule)
```

## Key Technologies

- **Backend**: NestJS 11, TypeORM, PostgreSQL, CQRS (@nestjs/cqrs), Swagger, class-validator
- **Frontend**: React 19, Vite, Redux Toolkit, RTK Query
- **Monorepo**: Nx 22
- **Testing**: Jest, Supertest, Playwright
- **Docker**: Multi-stage Dockerfile (development/production stages)

## Swagger Documentation

- Available at: `http://localhost:3000/api/docs`
- All DTOs must have `@ApiProperty()` decorators
- Command DTOs also use class-validator decorators (`@IsEmail()`, `@IsNotEmpty()`, etc.)
