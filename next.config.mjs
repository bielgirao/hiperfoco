/** @type {import('next').NextConfig} */

const remotePatterns = [
  { protocol: "https", hostname: "**.r2.dev" },
  { protocol: "https", hostname: "**.r2.cloudflarestorage.com" },
];

// Host público do bucket (domínio próprio / CDN), vindo da env
if (process.env.S3_PUBLIC_URL) {
  try {
    const url = new URL(process.env.S3_PUBLIC_URL);
    remotePatterns.push({ protocol: url.protocol.replace(":", ""), hostname: url.hostname });
  } catch {
    // S3_PUBLIC_URL inválida; ignora
  }
}

const nextConfig = {
  reactStrictMode: true,
  eslint: { ignoreDuringBuilds: true },
  images: { remotePatterns },
};

export default nextConfig;
