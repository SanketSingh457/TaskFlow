# TaskFlow

TaskFlow is an assignment-ready Android to-do application built with the bare
React Native CLI and TypeScript. It pairs a polished mobile client with a secure
Node.js/Express/MongoDB API. Every core and optional item from the supplied brief
is implemented; see [ASSIGNMENT_CHECKLIST.md](ASSIGNMENT_CHECKLIST.md).

## Highlights

- Email/password registration and login with bcrypt password hashing, JWTs, and
  persistent mobile sessions
- User-isolated task create, read, edit, complete/reopen, and delete flows
- Title, description, scheduled date-time, deadline, four priority levels,
  category, tags, status, and overdue state
- Redux Toolkit state management and a typed Axios API layer
- Search plus status, priority, and category filters
- Smart focus order combining completion, priority, deadline pressure, and
  scheduled time, alongside deadline/priority/scheduled/created sort modes
- Dashboard totals, pull-to-refresh, confirmation dialogs, loading/error/empty
  states, validation, and editable API server address
- Strict TypeScript, ESLint, unit tests with coverage, and an actual API E2E smoke
  test that verifies user isolation

## Project layout

```text
TODO-Native/
|-- mobile/                 React Native CLI TypeScript Android app
|   |-- src/components/     Reusable controls and task presentation
|   |-- src/screens/        Authentication, dashboard, and task form
|   |-- src/services/       API and persistent storage
|   |-- src/store/          Redux Toolkit auth/task slices
|   |-- e2e/android/        Release-APK device lifecycle test
|   `-- android/            Native Android project
|-- backend/                Express/Mongoose TypeScript API
|   |-- src/controllers/    Authentication and task use cases
|   |-- src/middleware/     JWT, validation, and error handling
|   |-- src/models/         MongoDB user and task schemas
|   |-- src/validators/     Zod request contracts
|   |-- railway.toml        Railway build, health, and restart configuration
|   `-- scripts/e2e.ts      Live API end-to-end verification
|-- release/                Local-only verified APK and checksum (Git-ignored)
|-- .github/workflows/      Automated typecheck, lint, test, and build gate
|-- RAILWAY_ATLAS_DEPLOYMENT.md  Credential-safe production runbook
`-- docker-compose.yml      Local MongoDB 8 service
```

## Prerequisites

- Node.js 22.11 or newer
- Android SDK Platform 36 and Build Tools 36
- JDK 17
- MongoDB 8, or Docker Desktop for the included Compose service

The repository's `mobile/android/build-local.cmd` is a convenience script for
this workstation's verified portable JDK under `.tools`. On another machine,
set `JAVA_HOME` to JDK 17 and use `mobile/android/gradlew.bat` normally.

Generated dependencies, build outputs, local environment files, APKs, IDE
metadata, and machine-specific tooling are excluded from Git. Only the template
Android debug key is committed so assignment APKs can be updated consistently;
it must not be reused for a store release.

## Install and run

Use `npm.cmd` instead of `npm` if PowerShell blocks script shims.

```powershell
cd D:\TODO-Native\backend
npm.cmd install

cd D:\TODO-Native\mobile
npm.cmd install
```

Start MongoDB and the API:

```powershell
cd D:\TODO-Native
docker compose up -d mongodb
npm.cmd run backend:dev
```

In another terminal, start Metro and the Android app:

```powershell
cd D:\TODO-Native
npm.cmd run mobile:start
npm.cmd run android
```

The Android emulator reaches the host API at the default
`http://10.0.2.2:4000/api`. For a USB-connected physical phone, run
`adb reverse tcp:4000 tcp:4000`, open **Server connection**, and save
`http://127.0.0.1:4000/api`. Remote servers must use HTTPS. The release network
policy permits local cleartext development endpoints only, and the modal's
**Test** button validates the connection before login.

## Verification

Run all static and automated checks:

```powershell
cd D:\TODO-Native
npm.cmd run verify
```

With MongoDB and the API running, execute the live end-to-end test:

```powershell
cd D:\TODO-Native
npm.cmd run test:e2e
```

That test registers two users, creates/lists/sorts/updates/completes/deletes a
task, checks statistics, and proves the second user cannot access the first
user's task.

For a complete pre-deployment gate, including the production TypeScript build:

```powershell
npm.cmd run deploy:check
```

## Production deployment

The selected production stack is Railway for the Node/Express API and MongoDB
Atlas for persistence. Configuration, credential placeholders, Atlas networking
requirements, local CLI deployment without GitHub, and final APK wiring are in
[RAILWAY_ATLAS_DEPLOYMENT.md](RAILWAY_ATLAS_DEPLOYMENT.md). Real credentials are
stored only in Railway variables and are rejected if missing in production.

## Build the APK

On this configured workstation:

```powershell
cd D:\TODO-Native
npm.cmd run apk
```

The installable artifact is produced at
`mobile/android/app/build/outputs/apk/release/app-release.apk`. The assignment
handoff copy is `release/TaskFlow-v1.1.0-android.apk`, accompanied by its SHA-256
checksum. The assignment build uses the template debug key for convenient
sideloading. Before publishing to Google Play, generate a private upload key and
replace the release signing configuration; never commit that key or its passwords.

The `release` directory is intentionally local-only. Upload the final verified
APK to Google Drive for assignment delivery instead of committing the binary to
the source repository.

Version 1.1.0 introduces the presentation-focused UI pass: a custom TaskFlow
identity, an illustrated authentication experience, a focus dashboard, animated
task cards, visually grouped task editing, and consistent empty, filter, sort,
loading, and connection states. Shared theme tokens and small focused components
keep those visuals readable and maintainable instead of duplicating styles.

The verified APK was installed and cold-launched on an API 36 emulator. Its
device test registered a real user, created a task through the Mongo-backed API,
completed it, confirmed deletion, and verified it disappeared from the list.

## Smart focus algorithm

Pending tasks receive a base priority score (100/200/300/400), up to 180 points
as a deadline approaches, an overdue boost of at least 300 points, and up to 40
points when their scheduled time is near or has arrived. Completed tasks receive
`-10000`, keeping active work first. The formula is documented and unit-tested in
both the API and mobile layers so its behavior stays consistent and explainable.

## API summary

All task routes require `Authorization: Bearer <token>`.

| Method   | Route                   | Purpose                                  |
| -------- | ----------------------- | ---------------------------------------- |
| `GET`    | `/api/health`           | Connection health check                  |
| `GET`    | `/api/ready`            | Process and MongoDB readiness check      |
| `POST`   | `/api/auth/register`    | Create account and return session        |
| `POST`   | `/api/auth/login`       | Authenticate and return session          |
| `GET`    | `/api/auth/me`          | Validate session/get current user        |
| `GET`    | `/api/tasks`            | Search, filter, sort, and paginate tasks |
| `GET`    | `/api/tasks/stats`      | Dashboard counts and categories          |
| `POST`   | `/api/tasks`            | Create task                              |
| `GET`    | `/api/tasks/:id`        | Fetch owned task                         |
| `PATCH`  | `/api/tasks/:id`        | Edit owned task                          |
| `PATCH`  | `/api/tasks/:id/toggle` | Complete or reopen task                  |
| `DELETE` | `/api/tasks/:id`        | Delete owned task                        |

## Security notes

- Passwords are hashed with bcrypt cost 12 and are never returned.
- JWT secrets and MongoDB connection strings live in ignored `.env` files.
- Authentication endpoints are rate-limited; Helmet, body-size limits, Zod
  validation, ownership filters, and structured error responses are enabled.
- Production refuses to boot without an explicit Atlas URI and a JWT secret of
  at least 64 characters.
- Railway provides HTTPS. `CORS_ORIGIN=*` is appropriate for this token-based
  native client; it can be replaced with comma-separated web origins if a browser
  client is introduced later.
