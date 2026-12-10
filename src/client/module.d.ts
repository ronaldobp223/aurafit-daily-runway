/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_STATIC_PAGES?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module '*.png' {
  const content: string;
  export default content;
}

declare module '*.jpg' {
  const content: string;
  export default content;
}
