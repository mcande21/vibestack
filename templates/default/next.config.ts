import type { NextConfig } from "next";
import { describeSecretsUnderPublicNames } from "./src/lib/env";

// Runs whenever the app starts or builds, before any code reaches a browser.
// The app stops with one plain sentence rather than a stack trace.
const secretInPublic = describeSecretsUnderPublicNames(Object.keys(process.env));
if (secretInPublic !== null) {
  console.error(`\n${secretInPublic}\n`);
  process.exit(1);
}

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
