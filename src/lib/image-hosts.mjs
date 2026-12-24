/**
 * Image hosts whose pictures go through Next.js image optimization
 * (resized and compressed on our server).
 *
 * Images from any other HTTPS host are still shown, but loaded straight
 * from their own site, so our server cannot be used to process images
 * from anywhere on the internet.
 *
 * Shared by next.config.mjs and the app, so it is plain JavaScript.
 */

/** Always allowed, on top of IMAGE_HOSTS (none at the moment). */
/** @type {string[]} */
const BUILT_IN_HOSTS = [];

/**
 * Hosts from IMAGE_HOSTS (comma separated, e.g. "images.example.com, *.cdn.example.com")
 * plus the built-in ones. Lower case, no blanks.
 * @param {string | undefined} value
 * @returns {string[]}
 */
export function parseImageHosts(value) {
  const extra = (value || "")
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
  return [...new Set([...BUILT_IN_HOSTS, ...extra])];
}
