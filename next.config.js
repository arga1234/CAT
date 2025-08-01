/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:5000/api/:path*', // external API
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'drive.google.com',
        pathname: '/uc**', // atau '/file/**'
      },
      {
        protocol: 'https',
        hostname: 'asset-2.tstatic.net',
      },
    ],
  },
}

module.exports = nextConfig
