import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	/* config options here */
	/* config options here */
};

export default nextConfig;

// Enable calling `getCloudflareContext()` in `next dev`.
// See https://opennext.js.org/cloudflare/bindings#local-access-to-bindings.
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// Only run this in development to avoid bundling issues in production
if (process.env.NODE_ENV === 'development') {
	initOpenNextCloudflareForDev();
}
