export default {
  experimental: { proxyTimeout: 600000 },
  rewrites: async () => [{ source: "/api/:path*", destination: "http://localhost:4000/api/:path*" }],
};
