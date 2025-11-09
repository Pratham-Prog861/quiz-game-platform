/** @type {import('next').NextConfig} */
const nextConfig = {
    output: 'standalone',
    images: {
        domains: ['cloud.appwrite.io'],
    },
    experimental: {
        optimizePackageImports: ['lucide-react'],
    },
}

module.exports = nextConfig
