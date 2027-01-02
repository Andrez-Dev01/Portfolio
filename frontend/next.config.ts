import type { NextConfig } from "next";

// Setting only one address would publish a contact form that cannot work.
if (process.env.API_URL && !process.env.NEXT_PUBLIC_API_URL) {
  throw new Error("API_URL is set, so set NEXT_PUBLIC_API_URL too.");
}

const nextConfig: NextConfig = {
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
