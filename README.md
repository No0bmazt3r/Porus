# Porus AI Monorepo

Welcome to the **Porus AI** monorepo. This project is a highly scalable, modern TypeScript workspace powered by **pnpm workspaces** and **Turborepo**.

## 🏗️ Project Structure

```text
.
├── apps/
│   └── web/            # Main React (Vite) Application
├── packages/
│   ├── config/         # Shared TypeScript and ESLint configurations
│   ├── ui/             # Shared React components and utilities
│   └── utils/          # Shared helper libraries
└── turbo.json          # Turborepo task pipeline
```

## 🚀 Getting Started

### Installation

```bash
pnpm install
```

### Development

```bash
pnpm dev
```

---

## 🛠️ Workflow

### 1. Committing Changes

We use **Commitizen** for professional, conventional commit messages.

```bash
git add .
pnpm commit
```

### 2. Releasing

To update the version and generate the **CHANGELOG.md**:

```bash
pnpm release
```

---

## 🛰️ Future Backend Integration

1. Create `apps/api`
2. Run `pnpm install` at the root
3. Share the same workflow and configurations immediately.

## 📄 License

MIT
