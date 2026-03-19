# Porus AI Dashboard

Admin Dashboard UI crafted with Porus AI and Vite. Built with responsiveness and accessibility in mind.

![alt text](public/images/porus-ai.png)

I've been creating dashboard UIs at work and for my personal projects. I always wanted to make a reusable collection of dashboard UI for future projects; and here it is now. While I've created a few custom components, some of the code is directly adapted from Porus AI examples.

> This is not a starter project (template) though. I'll probably make one in the future.

## 📚 Documentation

**New to the codebase?** Check out the **[Project Structure Guide](docs/STRUCTURE.md)** for a complete overview of:

- File organization and architecture
- How to add new pages and features
- Common editing tasks
- Quick reference for frequently edited files

## Features

- Light/dark mode
- Responsive & Accessible
- **Porus Nexus**: AI-powered Pulse (Consultant), Canvas (Image Gen), and Motion (Video Gen)
- **Content Planner**: Interactive calendar for scheduling social media posts
- **Content Library**: Media asset management and content drafting
- Global search command
- API-driven integrations settings (catalog, connect callback, connected accounts)
- Built-in Sidebar with multi-brand support

<details>
<summary>Customized Components (click to expand)</summary>

This project uses Porus AI components, but some have been slightly modified for better RTL (Right-to-Left) support and other improvements. These customized components differ from the original Porus AI versions.

If you want to update components using the Porus AI CLI (e.g., `npx porus-ai@latest add <component>`), it's generally safe for non-customized components. For the listed customized ones, you may need to manually merge changes to preserve the project's modifications and avoid overwriting RTL support or other updates.

> If you don't require RTL support, you can safely update the 'RTL Updated Components' via the Porus AI CLI, as these changes are primarily for RTL compatibility. The 'Modified Components' may have other customizations to consider.

### Modified Components

- scroll-area
- sonner
- separator

### RTL Updated Components

- alert-dialog
- calendar
- command
- dialog
- dropdown-menu
- select
- table
- sheet
- sidebar
- switch

**Notes:**

- **Modified Components**: These have general updates, potentially including RTL adjustments.
- **RTL Updated Components**: These have specific changes for RTL language support (e.g., layout, positioning).
- For implementation details, check the source files in `src/components/ui/`.
- All other Porus AI components in the project are standard and can be safely updated via the CLI.

</details>

## Tech Stack

**UI:** [Porus AI](https://ui.porus-ai.com) (TailwindCSS + RadixUI)

**Build Tool:** [Vite](https://vitejs.dev/)

**Routing:** [TanStack Router](https://tanstack.com/router/latest)

**Type Checking:** [TypeScript](https://www.typescriptlang.org/)

**Linting/Formatting:** [ESLint](https://eslint.org/) & [Prettier](https://prettier.io/)

**Icons:** [Lucide Icons](https://lucide.dev/icons/), [Tabler Icons](https://tabler.io/icons) (Brand icons only)

## Run Locally

Clone the project

```bash
  git clone https://github.com/No0bmazt3r/porus-ai.git
```

Go to the project directory

```bash
  cd porus-ai
```

Install dependencies

```bash
  pnpm install
```

Start the server

```bash
  pnpm run dev
```

## Integrations Flow (Settings)

The Settings Integrations page is backend-driven:

1. Fetch catalog:
  `GET /v1/integrations/catalog?userId=...`
2. Start Instagram OAuth:
  `GET /v1/integrations/instagram/auth-url?userId=...`
3. Callback redirect from API:
  `/settings/integrations?connected=instagram` or `?error=...`
4. Connected accounts list:
  `GET /v1/integrations/instagram/connections?userId=...`

This keeps secrets and provider-specific logic in the API and the web app focused on rendering and user interactions.

## Sponsoring this project ❤️

If you find this project helpful or use this in your own work, consider sponsoring to support development and maintenance. Don't worry, every penny helps. Thank you! 🙏

For questions or sponsorship inquiries, feel free to reach out at [sharvinkanesan6@gmail.com](mailto:sharvinkanesan6@gmail.com).

## Author

Crafted with 🤍 by Sharvin Kanesan

## License

Licensed under the [MIT License](https://choosealicense.com/licenses/mit/)
