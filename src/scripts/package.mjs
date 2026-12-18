import { packager } from "@electron/packager";

await packager({
  dir: ".",
  name: "JSON Table Viewer",
  out: "dist",
  overwrite: true,
  icon: "src/renderer/public/app-icon.icns",
  appBundleId: "com.supernaibaf.json-table-viewer",
  extendInfo: {
    CFBundleDocumentTypes: [
      {
        CFBundleTypeName: "JSON document",
        CFBundleTypeRole: "Viewer",
        LSHandlerRank: "Alternate",
        LSItemContentTypes: ["public.json"],
        CFBundleTypeExtensions: ["json"],
        CFBundleTypeMIMETypes: ["application/json"],
      },
    ],
  },
});
