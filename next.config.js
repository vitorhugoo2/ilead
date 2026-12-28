/** @type {import('next').NextConfig} */
const nextConfig = {
  // O projeto não usa ESLint configurado; não travar o build por lint.
  eslint: { ignoreDuringBuilds: true },
};

module.exports = nextConfig;
