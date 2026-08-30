import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /*
   * Pinned explicitly. Turbopack walks up looking for a lockfile to infer the
   * workspace root, finds one in the user's home directory, and then warns
   * that it is ignoring it because it sits outside this git repo. Naming the
   * root here stops the inference (and the warning) entirely.
   */
  turbopack: {
    root: path.resolve(import.meta.dirname),
  },
  /*
   * The floating dev badge sits bottom-left, exactly over the sidebar's
   * "Workspace settings" row. This project exists to be screenshotted, and a
   * dev-only overlay in every capture is worse than losing the badge.
   */
  devIndicators: false,
};

export default nextConfig;
