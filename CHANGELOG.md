# Changelog

## [0.2.0](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.1.0...v0.2.0) (2026-03-26)

### Features

* **auth:** add clerk auth integration with onboarding and idle session management ([77da548](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/77da5485358ffe2f7813830362b567f46e84f466))

## [0.1.0](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.94...v0.1.0) (2026-03-24)

### Features

* **ai-consultant:** implement persistent AI consultant chat with Porus branding ([d523185](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/d5231859d2d47a01dca661a24bc7069cf114c3e3))
* enhance AI insights and profile form initialization ([c789c25](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/c789c2552b2525790d3bd8024658ef01714e8f24))
* enhance analytics insights with caching and manual refresh options, update auth layout and sign-in components, and improve theme styling ([3dd1b41](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/3dd1b41e0c13135517fb586b200d59c7f2145387))

### Bug Fixes

* fix small issue for release ([eed254a](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/eed254a3e4054d13721b0b58c5077517a84512cd))

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

### [0.0.94](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.93...v0.0.94) (2026-03-24)


### Features

* add AI insights and recommendations feature with caching and database support ([d8d4be9](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/d8d4be95b4b767fbf8101bb9cb4742beb9d65cf0))
* add DialogDescription to upload and new post dialogs for improved user guidance ([2476fa9](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/2476fa9fd96b130eae507931c0c9ba473213b95f))
* add PushSubscriptionManager component for managing push notifications ([fbc7bfe](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/fbc7bfe936a55ee01918d167a2dcc30638f5f72d))
* **auth,analytics,ui:** complete clerk auth integration, fix analytics insights, and refactor servi ([210003e](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/210003ee57d167514aba6d69155df030af6cf03b))
* enhance analytics features with top posts and performance metrics endpoints ([b8070c2](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/b8070c2f8d36113aacef5a08cad7f73db144074e))
* enhance error handling for item deletion and post cancellation with clearer messages ([a3a5e29](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/a3a5e29152cb6e312bc07fb5f3f3e594c3bb15a5))
* enhance follower metrics handling and overview refresh logic ([b17ca27](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/b17ca27b88f2d127320a7e7dad96b3b232571e26))
* enhance media URL handling for custom domains and improve logging in scheduled post processing ([c6a53f6](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/c6a53f68b3b3f1d95a43ac1b817ddef4fa861c41))
* enhance push notification handling with remote test capabilities and improved error validation ([f2f0f87](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/f2f0f876dedda72117aae05e6f9b1edade0b9b3c))
* implement analytics data mode and user plan resolution for dynamic content rendering ([69aeb91](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/69aeb9137d56d3a6db3378f3a309220d33b71955))
* implement analytics feature with overview and upcoming posts endpoints, including API client setup ([7bc8769](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/7bc876997de17f10cf704afed4a107612efe6533))
* implement analytics refresh job and metrics service ([dc14528](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/dc145284eb652ce4a7a77f9f4a76b6bb451dd08c))
* implement notifications settings and management features ([6acec96](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/6acec962145f66623b755a3e746bd54e96b64bfa))
* implement push notifications form and integrate with push subscription logic ([3aff9bb](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/3aff9bb9f5b81855cc2b16702d29f5037fd560cb))
* integrate Clerk authentication and authorization ([6f61685](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/6f6168501c9237bc1a1a8486aa4e5a5881bc0df8))
* update queryKey in AISuggestion to include user plan for enhanced analytics insights ([a300266](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/a300266980b365c0f857c68d5df0602d9a84fcc1))
* update ScheduleStatus enum and clean up related migration scripts ([c2866c1](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/c2866c1485fc17aa15086293231e2f06ccc01001))


### Bug Fixes

* add error handling for blocked notifications in PushSubscriptionManager ([79805b4](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/79805b436edde8f6b91fbe161d9beb098dbf3017))
* add validation for VAPID_PUBLIC_KEY in push subscription handling ([9987fef](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/9987fef180da8d19707128394d2dfa92c5680129))
* improve error message for missing push notification subscription in music reminder posts ([c15f21b](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/c15f21b4fa77d47a3dcd77e8d312743349a8c56f))
* improve error message for missing push notification subscription in music reminder posts ([43038a2](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/43038a2df80a84692d40c053c9f54fe563e0aa10))
* remove unused DialogDescription import from upload metadata dialog ([4f42fa2](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/4f42fa2be967d40d64e18d6b17cfc23bd1a0857f))
* simplify error handling in push notifications enabling process ([92c68d2](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/92c68d2d85d1867f2da77a36709c3d3b23b59ca7))
* update Node.js version to 24 and add railwayignore file ([e6f92c7](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/e6f92c745bb251e9a1cabf170bcfb41260f714cb))
* update VITE_VAPID_PUBLIC_KEY in .env.example and improve error handling in PushSubscriptionManager ([feb9342](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/feb9342fad41378c6ad5dcc968406e9e0a250d6d))

### [0.0.93](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.92...v0.0.93) (2026-03-19)


### Bug Fixes

* carousel fix ([23f0ec1](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/23f0ec15db63936a533a706a1995a4773771819a))

### [0.0.92](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.91...v0.0.92) (2026-03-19)


### Bug Fixes

* solve lint and build issue ([2a301e0](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/2a301e070f37e4ca2cdb8b85e16bb9ed13416409))

### [0.0.91](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.90...v0.0.91) (2026-03-19)


### Features

* **notifications:** pass user push subscription to cloudflare worker ([cf5de2d](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/cf5de2da5fc750c2266c550982b0e64e36559b1b))

### [0.0.90](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.89...v0.0.90) (2026-03-19)


### Bug Fixes

* **content-library:** persist and display user title for multi-image uploads ([fc21d9c](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/fc21d9c689abc491d54609e08101947684dc32ae))

### [0.0.89](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.88...v0.0.89) (2026-03-19)


### Features

* **captions:** add caption service health endpoint ([2d0d1cc](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/2d0d1cc4f83a5877d97a547bd8fbcb316d72c0ce))

### [0.0.88](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.87...v0.0.88) (2026-03-19)


### Features

* **notification:** harden reminder retries with strict delivery states and 5m fail-safe ([7c313d9](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/7c313d9aa60604ffd05e624678f1dc291a28d9dd))

### [0.0.87](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.86...v0.0.87) (2026-03-19)


### Features

* **library:** implement multi-upload carousel support and fix library validation ([237c041](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/237c0416f9c1571ebadfec6fa7ffe985df6bb21d))

### [0.0.86](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.85...v0.0.86) (2026-03-19)

### [0.0.85](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.84...v0.0.85) (2026-03-19)


### Bug Fixes

* **planner:** prevent schedule dialog overflow and improve scheduling UX ([5967af5](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/5967af543563a3facb49059339ab56c75d88e17a))

### [0.0.84](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.83...v0.0.84) (2026-03-19)


### Features

* **notifications:** add reliable notification service with retry and dead-letter handling ([e23b820](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/e23b8201f00092f68175a504da4e762eb685c42a))

### [0.0.83](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.82...v0.0.83) (2026-03-19)


### Features

* **ai-caption:** added a caption generator feature when user upload picture ([61b38b7](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/61b38b7bb72197464577819bcb63ab30ff484ad0))

### [0.0.82](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.81...v0.0.82) (2026-03-19)


### Bug Fixes

* **content planner:** adjusted frontend feature ([3d04a23](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/3d04a2362cba41dc822d45dc3396177782a21c47))

### [0.0.81](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.80...v0.0.81) (2026-03-19)


### Features

* **integrations:** revamp connected accounts UI and add live Instagram follower sync ([1b9433f](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/1b9433f3c8ddd27f249a19ca1becdedd7cf1368f))

### [0.0.80](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.79...v0.0.80) (2026-03-19)

### [0.0.79](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.78...v0.0.79) (2026-03-19)

### [0.0.78](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.77...v0.0.78) (2026-03-19)


### Features

* **env:** implement multi-environment loading support ([6a0fdfa](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/6a0fdfaa52d6d1327f0152c42822a71976bc7e7a))

### [0.0.77](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.76...v0.0.77) (2026-03-18)


### Bug Fixes

* **api:** stabilize integrations fetch and improve api request handling observability ([d602d7a](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/d602d7a1080bff8119a8d92d367d3709b2e0ba2f))

### [0.0.76](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.75...v0.0.76) (2026-03-18)


### Bug Fixes

* **api:** run prisma seed during production startup after migrate deploy ([adcac06](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/adcac06cb329a430b48a2e0c7ea859a5369cd84d))

### [0.0.75](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.74...v0.0.75) (2026-03-18)


### Bug Fixes

* **ci:** add prisma migration-order check and guard unsafe migration ([175409f](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/175409f16cfd09061f4877065ed5ca14f40d722b))

### [0.0.74](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.73...v0.0.74) (2026-03-18)


### Bug Fixes

* **ci:** handle proxy/cors in production and run prisma migrate on startup ([b1f565b](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/b1f565b420a85c2245fe186fed5451f5416872d4))

### [0.0.73](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.72...v0.0.73) (2026-03-18)


### Bug Fixes

* **ci:** use turbo filtered frontend build and apps/web dist output in vercel config ([daddb37](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/daddb37ed7e8c5694df90ed58707c6ad9ddf745e))

### [0.0.72](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.71...v0.0.72) (2026-03-18)


### Bug Fixes

* **ci:** scope Vercel build config to frontend app only ([836ef9f](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/836ef9fef056b39b5a5732f105a1b30481c0bd53))

### [0.0.71](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.70...v0.0.71) (2026-03-18)


### Bug Fixes

* **buid:** remove root directory from vercel.json ([81b74f1](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/81b74f1f0cd0a2b712238647ac92ee81e16615c0))

### [0.0.70](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.69...v0.0.70) (2026-03-18)


### Bug Fixes

* **build:** remove root directory in yml as it has been set on vercel ([736ebd0](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/736ebd033c484f13a571c203ea4052c0bac66c8a))

### [0.0.69](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.68...v0.0.69) (2026-03-18)


### Bug Fixes

* **build:** resolve duplicated build issue ([e9990df](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/e9990df57f655930056dcc3468af9841e1eeaf84))

### [0.0.68](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.67...v0.0.68) (2026-03-18)


### Bug Fixes

* **ci:** remove prebuilt deploy flag from frontend Vercel workflow ([914b006](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/914b00644b6d938253af4b5de490d44f46b10246))

### [0.0.67](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.66...v0.0.67) (2026-03-18)


### Bug Fixes

* **build:** track web index.html and allow it in gitignore for Vite CI builds ([ee13fd1](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/ee13fd139f06d306ddb95b1249d5ae8274bf9201))

### [0.0.66](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.65...v0.0.66) (2026-03-18)


### Bug Fixes

* **ci:** harden railway deploy checks and switch frontend build back to pnpm ([372c534](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/372c534ae950b402ca220370189799e6d44c9e07))

### [0.0.65](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.64...v0.0.65) (2026-03-18)


### Bug Fixes

* **ci:** use vercel build and set explicit Vite root for frontend deploy ([15df77a](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/15df77af575f9118ffb44bf4d0fd4f51222dc098))

### [0.0.64](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.63...v0.0.64) (2026-03-18)


### Bug Fixes

* **ci:** fix deploy workflows for frontend and backend ([05529ed](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/05529ed744545204819bbb35c4a0c4a990e48963))

### [0.0.63](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.62...v0.0.63) (2026-03-18)


### Bug Fixes

* **build:** use process.cwd() for Vite root resolution ([61f2789](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/61f2789062a08527aca0af6304906bbd91d5e970))

### [0.0.62](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.61...v0.0.62) (2026-03-18)


### Bug Fixes

* **build:** fix ESM __dirname resolution in Vite config ([4f7f4cb](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/4f7f4cb291029163b3f62cd36d78e40bcfdd37c1))

### [0.0.61](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.60...v0.0.61) (2026-03-18)

### [0.0.60](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.59...v0.0.60) (2026-03-18)

### [0.0.59](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.58...v0.0.59) (2026-03-18)


### Bug Fixes

* **build:** explicitly configure Vite root and output directory for monorepo ([51cf359](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/51cf359044b5e91b68a6d4d7c4fb56c4d9996152))

### [0.0.58](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.57...v0.0.58) (2026-03-18)


### Bug Fixes

* **build:** add explicit Vite root and Vercel build configuration for monorepo ([6851cbf](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/6851cbfca2e89082533ea9a883ddf5792899bd21))

### [0.0.57](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.56...v0.0.57) (2026-03-18)


### Bug Fixes

* **ci:** set Vercel root directory and auto-generate Prisma client ([9ad10e0](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/9ad10e0b4b49651043291007465dd030dc14b005))

### [0.0.56](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.55...v0.0.56) (2026-03-18)


### Bug Fixes

* **ci:** updated the pnpm command ([bb20796](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/bb20796286f6596169837482f64f714992066586))

### [0.0.55](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.54...v0.0.55) (2026-03-18)


### Bug Fixes

* **format check:** formatted Readme with pnpm format ([f446a85](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/f446a8595bb5a4aefb5ab444b984c342093a967f))

### [0.0.54](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.53...v0.0.54) (2026-03-18)


### Bug Fixes

* **ci:** remove pinned pnpm version from frontend deploy workflow ([8a261d9](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/8a261d98cd5e481c92a4cba12daf94927c3592aa))

### [0.0.53](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.52...v0.0.53) (2026-03-18)


### Bug Fixes

* **ci:** add detach flag to Railway deploy command ([3b0eae7](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/3b0eae7a744e9ef9f4d65431a084f4c560b94702))

### [0.0.52](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.51...v0.0.52) (2026-03-17)

### [0.0.51](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.50...v0.0.51) (2026-03-17)


### Features

* **api:** add database scheduler mode for free-tier deployment ([b409021](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/b409021a0819af2275daf15e760d87a7108083c8))

### [0.0.50](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.49...v0.0.50) (2026-03-17)

### [0.0.49](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.48...v0.0.49) (2026-03-17)


### Features

* **instagram:** wire content library and planner with failed post details ([6a56b67](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/6a56b675f29544a8ffa32b9a72e27efd6c43a295))

### [0.0.48](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.47...v0.0.48) (2026-03-16)


### Features

* **web:** integrate content library and planner with backend APIs ([dabac01](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/dabac01b785225c9fd5caa9a4b7a4b637f995ee7))

### [0.0.47](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.46...v0.0.47) (2026-03-16)


### Features

* **api:** add content library, scheduler, and publish worker pipeline ([43aa3ea](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/43aa3ea7f186f77a213c7878d23c66f482d3af1e))

### [0.0.46](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.45...v0.0.46) (2026-03-16)


### Bug Fixes

* **api:** move prisma seed config to prisma.config.ts ([cf5118a](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/cf5118a4b660ade037378e435666c78e44dfdc30))

### [0.0.45](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.44...v0.0.45) (2026-03-16)


### Features

* **api:** add instagram token refresh job and media polling ([809598d](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/809598d3a66e4b8ac634c29c073ff6b3f41f1e0e))
* implement token refresh service and job for Instagram connections ([f18fb87](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/f18fb8706099afc69e37647b6e79919d21b9f7c7))

### [0.0.44](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.43...v0.0.44) (2026-03-14)

### [0.0.43](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.42...v0.0.43) (2026-03-14)


### Features

* **integrations:** modularize Instagram integration and add active account switching ([0440965](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/0440965fe3edc031d2cef0f2eec9f3d48c7b0672))

### [0.0.42](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.41...v0.0.42) (2026-03-14)


### Features

* **integrations:** add Instagram backend integration and settings connect flow ([4451b38](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/4451b3871b1e21cbdb5b76d5f72bcee7abb06996))

### [0.0.41](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.40...v0.0.41) (2026-03-14)


### Features

* **integrations:** instead update after changing the json file ([d5508a1](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/d5508a17f772e341736a0b09c58e12689a4b6420))

### [0.0.40](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.39...v0.0.40) (2026-03-13)


### Features

* **integrations:** dd backend catalog and API-hosted provider icons ([0f3747a](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/0f3747a647d3ee3b11ca888988d76c86d0f4be93))

### [0.0.39](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.38...v0.0.39) (2026-03-13)

### [0.0.38](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.37...v0.0.38) (2026-03-13)


### Features

* **workspace:** update changlog feat ([bb249af](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/bb249af35822e9ffb9fec554d2c92f8a1f5c548f))

### [0.0.37](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.36...v0.0.37) (2026-03-13)


### Features

* **workspace:** complete monorepo migration with centralized scripts ([0bdb8d3](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/0bdb8d3c7c6152ee6ebd3ec2a40ea45d409e486f))

### [0.0.36](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.35...v0.0.36) (2026-03-13)


### Bug Fixes

* ran pnpm format:check to check for formatting ([923b783](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/923b783516ac1ebe8c2e5a66c1d31ee0082db9a5))

### [0.0.35](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.34...v0.0.35) (2026-03-13)


### Features

* **integrations:** finalize social publishing scope with 13 core platforms ([06e12ce](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/06e12ceeaf7f797241ee511639020f58e6061476))

### [0.0.34](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.33...v0.0.34) (2026-03-13)

### [0.0.33](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.32...v0.0.33) (2026-03-13)

### [0.0.32](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.31...v0.0.32) (2026-03-13)

### [0.0.31](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.30...v0.0.31) (2026-03-13)


### Features

* **integrations:** redesign brand icons using professional Tabler outlines ([78662f8](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/78662f8955efefcae111a799b473714de3a26e16))

### [0.0.30](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.29...v0.0.30) (2026-03-13)


### Features

* **settings/integrations:** update integration list and add category-based filtering ([19bab0e](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/19bab0e965bf5b07f53c70bbf3d945a6e1dd5b58))

### [0.0.29](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.28...v0.0.29) (2026-02-20)


### Bug Fixes

* **types:** specify icon type as LucideIcon in TopStatsProps ([0b99978](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/0b999782e4b565b444789a8b63ccd1ee4a6afcfc))

### [0.0.28](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.27...v0.0.28) (2026-02-20)

### [0.0.27](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.26...v0.0.27) (2026-02-20)


### Features

* **dashboard:** add notifications component to dashboard ([237cb52](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/237cb521bdbe7a59e2ab5b83e3f6ad36ffcafadb))

### [0.0.26](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.25...v0.0.26) (2026-02-20)


### Features

* **dashboard:** add performance chart, reports section, and top posts component ([a0291fb](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/a0291fba65cc41285bbb8cf462cd23823c4ae62a))

### [0.0.25](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.24...v0.0.25) (2026-02-20)


### Features

* **dashboard:** add AI suggestions, connected platforms, top stats, and upcoming posts components ([76ac766](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/76ac7665df09804368143946f99c77b68bc4186e))

### [0.0.24](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.23...v0.0.24) (2026-02-20)


### Features

* **search:** remove unused search imports from various components ([095d235](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/095d2358c2d655285ba79fec871218c3de6e1bcc))

### [0.0.23](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.22...v0.0.23) (2026-02-20)


### Features

* **ai-studio:** update feature names and remove search component from various headers ([f211cf1](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/f211cf12b6caf7b0b26a96338f7d0263a87c7c6b))

### [0.0.22](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.21...v0.0.22) (2026-02-20)


### Features

* **tanstack:** add @tanstack/react-table and @faker-js/faker dependencies; update imports ([33be05e](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/33be05e4e47d2cbeac370c5ed8e46a773ecdef4a))

### [0.0.21](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.20...v0.0.21) (2026-02-20)

### [0.0.20](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.19...v0.0.20) (2026-02-20)


### Features

* **ai-consultant:** add ConsultantHeader, ModelSelector, and WelcomeScreen components ([57d69b9](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/57d69b943ecf2db4152dea526503699401c3c406))

### [0.0.19](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.18...v0.0.19) (2026-02-20)


### Features

* **ai-consultant:** add recent chats sidebar and fix runtime errors ([32bce07](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/32bce0767fd844a789fb83224e2145848b2a92a3))

### [0.0.18](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.17...v0.0.18) (2026-02-20)


### Features

* add image generator types and settings components ([f4ac55d](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/f4ac55ddb7036e626b6b06572ae7eaf8d00e7231))
* implement AI consultant page with chat functionality and file uploads ([3fe3aaf](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/3fe3aafb402255fb49cc6c254fcb4cf03a8d5936))
* refactor content library and planner components to use centralized types and improve structure ([d272409](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/d27240982b727902fae6ec17cd7be1e3d494b6d0))

### [0.0.17](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.16...v0.0.17) (2026-02-19)

### [0.0.16](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.15...v0.0.16) (2026-02-19)


### Bug Fixes

* resolve tsconfig and component naming conflicts blocking build ([5b92ae5](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/5b92ae5bac3823276e857c4a7e874c0f757a9a58))

### [0.0.15](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.14...v0.0.15) (2026-02-19)

### [0.0.14](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.13...v0.0.14) (2026-02-19)

### [0.0.13](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.12...v0.0.13) (2026-02-19)


### Bug Fixes

* **lint:** resolve eslint errors in image-grid.tsx ([74b6a1a](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/74b6a1a0ea7732908ed82aa09b9a1bfd12167d2a))

### [0.0.12](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.11...v0.0.12) (2026-02-19)

### [0.0.11](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.10...v0.0.11) (2026-02-19)


### Features

* **ai studio:** updated AI Studio with three pages ([a246241](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/a2462418ea006da0138cca5bf9a794374ad1127c))

### [0.0.10](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.9...v0.0.10) (2026-02-18)


### Features

* **content-planner:** add dynamic calendar with shadcn date/time pickers and library post selection ([9795761](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/97957617eb40cc1556435896b7d8653698c47ab9))

### [0.0.9](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.8...v0.0.9) (2026-02-18)

### [0.0.8](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.7...v0.0.8) (2026-02-18)

### [0.0.7](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.6...v0.0.7) (2026-02-18)


### Features

* **ui:** update sidebar with AI Studio section and remove display settings ([8efd29b](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/8efd29bf9b3c814d3fd9014df9241e63076fd8b5))

### [0.0.6](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.5...v0.0.6) (2026-02-18)


### Features

* **ui:** consolidate settings, clean headers, add AI Studio icons ([6ef9155](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/6ef915561816d11651541590391129bb8e082f66))

### [0.0.5](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.4...v0.0.5) (2026-02-18)


### Features

* **ui:** consolidate settings and clean up header ([9672add](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/9672add06464b9cb39ff2af73dba8bbf9274b4cc))

### [0.0.4](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.3...v0.0.4) (2026-02-18)


### Features

* **dashboard:** add reports and notifications tabs and clean up UI ([05d4ccf](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/05d4ccf8d20411d26b96d0de8fe8d7a4f6570cf5))

### [0.0.3](https://github.com/No0bmazt3r/Post-Terus-Porus-/compare/v0.0.2...v0.0.3) (2026-02-18)


### Features

* **initial release:** updated the logos, readme, and replace shadcn text ([8effa59](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/8effa597a8e1e695c4005505b18ad31f1954bee2))

### 0.0.2 (2026-02-18)


### Features

* Initial commit of Porus AI ([9f63a4b](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/9f63a4b4a5a9a658a16584d05d3d5d61e3cb0bfc))
* **initial commit:** forked another repo and made another change from it ([2a4072a](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/2a4072a74e01cddbee238018f80c625f9e14a440))

### 0.0.1 (2026-02-18)


### Features

* Initial commit of Porus AI ([9f63a4b](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/9f63a4b4a5a9a658a16584d05d3d5d61e3cb0bfc))
* **initial commit:** forked another repo and made another change from it ([2a4072a](https://github.com/No0bmazt3r/Post-Terus-Porus-/commit/2a4072a74e01cddbee238018f80c625f9e14a440))

# Changelog

All notable changes to this project will be documented in this file.
