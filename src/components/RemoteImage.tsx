import Image, { type ImageProps } from "next/image";

const OPTIMIZED_HOSTS = (process.env.IMAGE_HOSTS || "").split(",").filter(Boolean);

/** Whether `src` is on a host that next.config.mjs lets the image optimizer fetch. */
function canOptimize(src: string): boolean {
  let host: string;
  try {
    host = new URL(src).hostname.toLowerCase();
  } catch {
    return false;
  }
  return OPTIMIZED_HOSTS.some((allowed) => {
    if (!allowed.startsWith("*.")) return host === allowed;
    // Like next.config's remotePatterns, "*." stands for exactly one subdomain.
    const suffix = allowed.slice(1);
    const sub = host.slice(0, -suffix.length);
    return host.endsWith(suffix) && sub.length > 0 && !sub.includes(".");
  });
}

/**
 * next/image for pictures from outside sites. Images from the hosts in
 * IMAGE_HOSTS (and YouTube thumbnails) are optimized; any other image is
 * shown as is, straight from its own site. Works in server and client components.
 */
export function RemoteImage({ src, ...props }: Omit<ImageProps, "src"> & { src: string }) {
  // eslint-disable-next-line jsx-a11y/alt-text -- alt is passed through in props
  return <Image {...props} src={src} unoptimized={props.unoptimized || !canOptimize(src)} />;
}
