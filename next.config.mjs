/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { unoptimized: true },
  // 團集會辦理流程與財務請款原本在資源庫底下，舊連結轉到新位置
  async redirects() {
    return [{ source: '/resources/process', destination: '/process', permanent: true }];
  },
};
export default nextConfig;
