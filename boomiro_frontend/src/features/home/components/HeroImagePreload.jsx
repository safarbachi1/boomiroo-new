function ensureHttps(url) {
  if (!url) return '';
  return url.replace(/^http:/, 'https:');
}

/**
 * Preload هیرو قبل از hydrate، با media query درست —
 * تا موبایل منتظر تصویر دسکتاپ نماند.
 */
export default function HeroImagePreload({ banner }) {
  const item = Array.isArray(banner) ? banner[0] : banner;
  const desktop = ensureHttps(item?.image_desktop || item?.image);
  const mobile = ensureHttps(item?.image_mobile || item?.image);

  if (!desktop && !mobile) {
    return null;
  }

  return (
    <>
      {desktop ? (
        <link
          rel="preload"
          as="image"
          href={desktop}
          media="(min-width: 1025px)"
          fetchPriority="high"
        />
      ) : null}
      {mobile ? (
        <link
          rel="preload"
          as="image"
          href={mobile}
          media="(max-width: 1024px)"
          fetchPriority="high"
        />
      ) : null}
    </>
  );
}
