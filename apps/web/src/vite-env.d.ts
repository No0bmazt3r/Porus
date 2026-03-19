/// <reference types="vite/client" />

interface ImportMetaEnv {
	readonly VITE_API_BASE_URL?: string
	readonly VITE_VAPID_PUBLIC_KEY?: string
	readonly VITE_ENABLE_PUSH_TEST_TOOLS?: string
}

interface ImportMeta {
	readonly env: ImportMetaEnv
}
