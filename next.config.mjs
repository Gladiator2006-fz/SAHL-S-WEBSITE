/** Static export: `npm run build` writes the whole site to out/ (plain HTML, CSS and JS). */
const nextConfig = {
  output: 'export',
  images: { unoptimized: true },
  reactStrictMode: true,
};
export default nextConfig;
