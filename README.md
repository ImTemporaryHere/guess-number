# Guess Number - Nx Monorepo

<a alt="Nx logo" href="https://nx.dev" target="_blank" rel="noreferrer"><img src="https://raw.githubusercontent.com/nrwl/nx/master/images/nx-logo.png" width="45"></a>

Nx monorepo with NestJS backend and React frontend.

## Project Structure

```
guess-number/
├── apps/
│   ├── api/          # NestJS backend
│   ├── api-e2e/      # API E2E tests
│   ├── client/       # React frontend (Vite)
│   └── client-e2e/   # Frontend E2E tests (Playwright)
```

## Quick Start

### Install Dependencies

```sh
npm install
```

### Docker Setup

**Recommended Development (Hot Reload Working):**
```sh
# Start PostgreSQL in Docker
docker-compose -f docker-compose.dev.yml up -d

# Run API locally (hot reload works!)
npx nx serve api
```

**Alternative: Full Docker Stack (No Hot Reload):**
```sh
# Run both PostgreSQL and API in Docker
docker-compose up -d

# View logs
docker-compose logs -f api

# Stop containers
docker-compose down
```

**Note:** Hot reload doesn't work properly in Docker on Windows. Use the recommended setup above for the best development experience.

### Run Applications in Development Mode

**Start Backend (NestJS):**
```sh
npx nx serve api
```
- Runs on http://localhost:3000/api
- Swagger docs on http://localhost:3000/api/docs
- Hot reload enabled
- Debug mode on port 9229

**Start Frontend (React):**
```sh
npx nx serve client
```
- Runs on http://localhost:4200
- Hot reload enabled (Vite HMR)
- Dev server with fast refresh

**Run Both Apps in Parallel (Recommended for Development):**
```sh
npx nx run-many --target=serve --projects=api,client --parallel
```
This command starts both backend and frontend simultaneously in watch mode.

### Run Applications in Production Mode

Run the applications with production builds and without hot reload:

**Start Backend (Production Mode):**
```sh
npx nx serve api --configuration=production
```
- Uses production build with optimizations
- No hot reload
- Minified code

**Start Frontend (Production Mode):**
```sh
npx nx preview client
```
- Builds and serves the production bundle
- No hot reload or HMR
- Optimized and minified

**Run Both Apps in Production Mode:**
```sh
npx nx serve api --configuration=production & npx nx preview client
```

### Build Applications for Production

**Build Backend:**
```sh
npx nx build api
```
Output: `dist/apps/api/`

**Build Frontend:**
```sh
npx nx build client
```
Output: `dist/apps/client/`

**Build All:**
```sh
npx nx run-many --target=build --all
```

**Run Production Build:**
```sh
# After building
node dist/apps/api/main.js
```

### Run Tests

**Test Backend (API):**
```sh
npx nx test api
```
Runs E2E tests for the NestJS API using Jest and Supertest. Tests include:
- HTTP endpoint verification
- Request/response validation
- Full application context testing

**Test Backend with Coverage:**
```sh
npx nx test api --configuration=ci
```
Runs tests with code coverage report in `coverage/apps/api/`

**Test Frontend:**
```sh
npx nx test client
```

**Run All Tests:**
```sh
npx nx run-many --target=test --all
```

### E2E Tests

**Backend E2E:**
```sh
npx nx e2e api-e2e
```

**Frontend E2E:**
```sh
npx nx e2e client-e2e
```

## Development Workflow

### RTK Query Code Generation

The frontend uses RTK Query with automatic code generation from the backend's Swagger API.

**Regenerate API Client (after backend API changes):**
```sh
npm run generate-api
```

Or manually:
```sh
cd apps/client
npx @rtk-query/codegen-openapi rtk-query-codegen.config.js
```

This generates TypeScript types and hooks in `apps/client/src/store/api.ts` based on your Swagger documentation.

**Note:** Make sure the backend is running before generating the API client.

## Tech Stack

- **Backend:** NestJS, TypeScript, Webpack, Swagger, class-validator
- **Frontend:** React 19, TypeScript, Vite, Redux Toolkit, RTK Query
- **Monorepo:** Nx 22
- **Testing:** Jest, Playwright

---

## Nx Workspace Information

[Learn more about this workspace setup and its capabilities](https://nx.dev/getting-started/intro#learn-nx?utm_source=nx_project&amp;utm_medium=readme&amp;utm_campaign=nx_projects) or run `npx nx graph` to visually explore what was created.

## Run tasks

To run tasks with Nx use:

```sh
npx nx <target> <project-name>
```

For example:

```sh
npx nx build myproject
```

These targets are either [inferred automatically](https://nx.dev/concepts/inferred-tasks?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) or defined in the `project.json` or `package.json` files.

[More about running tasks in the docs &raquo;](https://nx.dev/features/run-tasks?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

## Add new projects

While you could add new projects to your workspace manually, you might want to leverage [Nx plugins](https://nx.dev/concepts/nx-plugins?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) and their [code generation](https://nx.dev/features/generate-code?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) feature.

To install a new plugin you can use the `nx add` command. Here's an example of adding the React plugin:
```sh
npx nx add @nx/react
```

Use the plugin's generator to create new projects. For example, to create a new React app or library:

```sh
# Generate an app
npx nx g @nx/react:app demo

# Generate a library
npx nx g @nx/react:lib some-lib
```

You can use `npx nx list` to get a list of installed plugins. Then, run `npx nx list <plugin-name>` to learn about more specific capabilities of a particular plugin. Alternatively, [install Nx Console](https://nx.dev/getting-started/editor-setup?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) to browse plugins and generators in your IDE.

[Learn more about Nx plugins &raquo;](https://nx.dev/concepts/nx-plugins?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) | [Browse the plugin registry &raquo;](https://nx.dev/plugin-registry?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

## Set up CI!

### Step 1

To connect to Nx Cloud, run the following command:

```sh
npx nx connect
```

Connecting to Nx Cloud ensures a [fast and scalable CI](https://nx.dev/ci/intro/why-nx-cloud?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) pipeline. It includes features such as:

- [Remote caching](https://nx.dev/ci/features/remote-cache?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
- [Task distribution across multiple machines](https://nx.dev/ci/features/distribute-task-execution?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
- [Automated e2e test splitting](https://nx.dev/ci/features/split-e2e-tasks?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
- [Task flakiness detection and rerunning](https://nx.dev/ci/features/flaky-tasks?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

### Step 2

Use the following command to configure a CI workflow for your workspace:

```sh
npx nx g ci-workflow
```

[Learn more about Nx on CI](https://nx.dev/ci/intro/ci-with-nx#ready-get-started-with-your-provider?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

## Install Nx Console

Nx Console is an editor extension that enriches your developer experience. It lets you run tasks, generate code, and improves code autocompletion in your IDE. It is available for VSCode and IntelliJ.

[Install Nx Console &raquo;](https://nx.dev/getting-started/editor-setup?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

## Useful links

Learn more:

- [Learn more about this workspace setup](https://nx.dev/getting-started/intro#learn-nx?utm_source=nx_project&amp;utm_medium=readme&amp;utm_campaign=nx_projects)
- [Learn about Nx on CI](https://nx.dev/ci/intro/ci-with-nx?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
- [Releasing Packages with Nx release](https://nx.dev/features/manage-releases?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
- [What are Nx plugins?](https://nx.dev/concepts/nx-plugins?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

And join the Nx community:
- [Discord](https://go.nx.dev/community)
- [Follow us on X](https://twitter.com/nxdevtools) or [LinkedIn](https://www.linkedin.com/company/nrwl)
- [Our Youtube channel](https://www.youtube.com/@nxdevtools)
- [Our blog](https://nx.dev/blog?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
