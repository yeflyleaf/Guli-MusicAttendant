/// <reference types="vite/client" />

interface Window {
  __preloadPromise?: Promise<void>
}

declare const __APP_VERSION__: string

