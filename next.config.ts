const url = process.env.SUPABASE_URL?.trim();
export default {
  outputFileTracingRoot: process.cwd(),
  images: {
    remotePatterns:
      url && /^https:\/\/[a-z0-9]{20}\.supabase\.co\/?$/.test(url)
        ? [new URL("/storage/v1/object/public/akasya-images/*", url)]
        : [],
  },
};
