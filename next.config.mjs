/** @type {import('next').NextConfig} */
const nextConfig = {
    experimental: {
      // keep visited/prefetched dynamic pages in the client router cache for 5 min,
      // so switching sections is instant. Mutations call revalidatePath/refresh.
      staleTimes: { dynamic: 300, static: 300 },
    },
    images: {
      remotePatterns: [
        {
          protocol: "https",
          hostname: "randomuser.me",
        },
      ],
    },
  };
  
  export default nextConfig;