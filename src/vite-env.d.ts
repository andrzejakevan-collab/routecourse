/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_OSRM_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
