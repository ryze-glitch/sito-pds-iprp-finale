/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath: '/concorso', // <-- QUESTO E' IL SEGRETO CHE SBLOCCA TUTTO
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;