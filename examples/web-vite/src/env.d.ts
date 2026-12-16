interface ImportMetaEnv {
  readonly VITE_HOLOCEIVE_KEY: string;
  readonly VITE_HOLOCEIVE_OBJECT_ID?: string;
  readonly VITE_HOLOCEIVE_IMAGE_TARGET_ID?: string;
  readonly VITE_HOLOCEIVE_COLLECTION_ID?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
