/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_TMDB_API_KEY?: string;
  readonly VITE_AUTHORIZED_MEDIA_HOSTS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
