# Porus AI Monorepo

Welcome to the **Porus AI** monorepo. This project is a highly scalable, modern TypeScript workspace powered by **pnpm workspaces**, **Turborepo**, and **Changesets**.

## 🏗️ Project Structure

```text
.
├── apps/
│   └── web/            # Main React (Vite) Application
├── packages/
│   ├── config/         # Shared TypeScript and ESLint configurations
│   ├── ui/             # Shared React components and utilities
│   └── utils/          # Future shared helper libraries
├── .changeset/         # Versioning and changelog management
├── .github/            # GitHub Actions & Workflows
└── turbo.json          # Turborepo task pipeline
```

## 🚀 Getting Started

### Prerequisites
- [Node.js 20+](https://nodejs.org/)
- [pnpm 9+](https://pnpm.io/installation)

### Installation
Run the following command from the root to install all dependencies and link internal packages:
```bash
pnpm install
```

### Development
Start all applications (currently just `web`) in development mode:
```bash
pnpm dev
```

### Build
Build all packages and applications:
```bash
pnpm build
```

### Linting & Formatting
Run workspace-wide linting and formatting:
```bash
pnpm lint
pnpm format
```

---

## 🛠️ Modern Workflow (Important)

We use a structured workflow to ensure consistency and clean versioning.

### 1. Committing Changes
We use **Commitizen** for professional, conventional commit messages.
```bash
# Stage your changes
git add .

# Run the interactive commit prompt
pnpm commit
```

### 2. Versioning with Changesets
Instead of automated version bumps based on commits, we use **Changesets** to precisely control versioning across the monorepo.
```bash
# Run this AFTER committing your work
pnpm changeset
```
Follow the prompts to select which packages changed and the type of version bump (major/minor/patch).

### 3. Releasing
To update versions and generate the changelog:
```bash
pnpm version-packages
```

---

## 🛰️ Future Backend Integration
This monorepo is "Backend Ready." To add a new backend (e.g., Node.js, Express, or Go):
1. Create a new folder: `apps/api`
2. Initialize it with `pnpm init`
3. Add it to the workspace by running `pnpm install` at the root.
4. Your backend will automatically share the same linting, formatting, and commit standards.

## 📄 License
This project is licensed under the MIT License.
