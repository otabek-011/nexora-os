# Nexora OS

Nexora OS is a browser-based development workspace for Swift and SwiftUI projects. It combines code editing, project files, live layout previews, and an optional GitHub Actions pipeline for compiling and running projects on an iOS simulator. You can work from Windows or Linux and send native builds to a macOS runner.

**O‘zbekcha:** Nexora OS — Swift va SwiftUI loyihalari uchun brauzerda ishlaydigan dasturlash muhiti. Kod yozish, fayllarni boshqarish va interfeysni ko‘rish bir joyda. Tayyor kodni GitHub Actions orqali macOS runner’da kompilyatsiya qilish va iOS Simulator natijasini ko‘rish mumkin.

## What it helps you do

| Need | How Nexora OS helps |
| --- | --- |
| Work on Swift projects from a computer without Xcode | Edit Swift files in Monaco, organize them in the project navigator, and submit builds to a configured GitHub Actions macOS runner. |
| Iterate on a SwiftUI layout before starting a build | Preview supported views and modifiers in the browser. The built-in renderer approximates SwiftUI and covers common components such as `VStack`, `Text`, and `Button`. |
| Diagnose a native build failure | Review Xcode build logs and compiler diagnostics, then jump to the affected source line. |
| Review the native iOS result remotely | The workflow can build and launch the app in iOS Simulator and return a screenshot. |
| Keep a workspace available between sessions | Browser storage keeps local work, and a configured PostgreSQL backend supports accounts and project synchronization. |

## Run locally

Install Node.js 20 or later and npm. From the repository directory:

```bash
npm ci
npm run dev
```

Open the Vite URL printed in the terminal, usually `http://localhost:5173`. The frontend build is available through `npm run build`.

### Start the backend

For accounts, server-side projects, and native builds, create a PostgreSQL database named `nexora_os`. Add a local `.env` file at the project root:

```dotenv
PORT=4040
DATABASE_URL=postgresql://postgres:YOUR_LOCAL_PASSWORD@localhost:5432/nexora_os
JWT_SECRET=replace-with-a-random-local-secret
```

Start the API in a second terminal with `npm run server`. On startup, the backend applies the database migrations. The frontend expects the local API on port 4040.

### Enable Xcode builds

This repository contains the public source. For native builds, enable Actions in a **separate private build repository** containing this project's workflows. Give a fine-grained GitHub token access to that repository, with **Contents** and **Actions** read/write permissions. Changing workflow files through the token also requires **Workflows** permission.

```dotenv
GITHUB_TOKEN=your_repository_scoped_token
GITHUB_REPO=your-account/your-private-build-repo
```

Restart the backend, open a Swift project, and select **Run**. Nexora sends project source files to a branch in the configured build repository, so keep that repository private when working with nonpublic code. The workflow builds for iOS Simulator with code signing disabled. Available macOS runners and usage limits are determined by GitHub Actions.

## Release

**v1.0.0** is the first GitHub release of the Nexora OS workspace. It includes the browser editor, SwiftUI preview, project storage, and the GitHub Actions build integration.
