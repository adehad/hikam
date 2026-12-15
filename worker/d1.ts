/**
 * The Worker's D1 databases, by the IDs that `cf d1 create` prints. Workers
 * Previews bind `preview`, so edits made on a preview never reach production
 * data. All previews share it.
 */
export const DATABASES = {
  production: { name: "hikam", id: "18d28219-82db-4a80-aebe-c089d9d44e7e" },
  preview: { name: "hikam-preview", id: "d7841a68-9075-43ce-b7f0-05cede80ade1" },
} as const;
