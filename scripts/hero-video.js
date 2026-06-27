/**
 * Hero background video — deferred after full page load.
 *
 * Variants: assets/video/hero-bg-{540,768,1280,1920}.webm
 * Default fallback: FUTURE4PRIMA.webm
 */

const VIDEO_VARIANTS = [
  { width: 540, src: "assets/video/hero-bg-540.webm" },
  { width: 768, src: "assets/video/hero-bg-768.webm" },
  { width: 1280, src: "assets/video/hero-bg-1280.webm" },
  { width: 1920, src: "assets/video/hero-bg-1920.webm" },
];

const VIDEO_FALLBACKS = [
  "assets/video/FUTURE4PRIMA.webm",
];

function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function pickHeroVideoSrc() {
  const cssW = window.innerWidth || 1280;
  const dpr = window.devicePixelRatio || 1;
  const target = Math.min(cssW * dpr, 1920);
  for (const v of VIDEO_VARIANTS) {
    if (target <= v.width) return v.src;
  }
  return VIDEO_VARIANTS[VIDEO_VARIANTS.length - 1].src;
}

function heroVideoCandidates() {
  const primary = pickHeroVideoSrc();
  const rest = VIDEO_FALLBACKS.filter((s) => s !== primary);
  return [primary, ...rest];
}

function scheduleAfterLoad(fn) {
  if (document.readyState === "complete") {
    const ric = window.requestIdleCallback || ((cb) => setTimeout(cb, 1));
    ric(fn);
    return;
  }
  window.addEventListener("load", () => {
    const ric = window.requestIdleCallback || ((cb) => setTimeout(cb, 1));
    ric(fn);
  }, { once: true });
}

function revealVideo(video) {
  video.classList.add("is-visible");
}

function attachHeroVideo(video) {
  if (!video || video.dataset.heroVideoBound === "1") return;
  video.dataset.heroVideoBound = "1";

  const candidates = heroVideoCandidates();
  let candidateIndex = 0;

  const hideVideo = () => {
    video.removeAttribute("src");
    video.load();
    video.classList.remove("is-visible");
  };

  const onReady = () => {
    const playPromise = video.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise.then(() => revealVideo(video)).catch(hideVideo);
    } else {
      revealVideo(video);
    }
  };

  const tryLoad = () => {
    if (candidateIndex >= candidates.length) {
      hideVideo();
      return;
    }
    const src = candidates[candidateIndex];
    candidateIndex += 1;

    const onError = () => {
      video.removeEventListener("canplay", onCanPlay);
      tryLoad();
    };
    const onCanPlay = () => {
      video.removeEventListener("error", onError);
      onReady();
    };

    video.addEventListener("error", onError, { once: true });
    video.addEventListener("canplay", onCanPlay, { once: true });
    video.src = src;
    video.load();

    if (video.readyState >= 2) {
      video.removeEventListener("error", onError);
      video.removeEventListener("canplay", onCanPlay);
      onReady();
    }
  };

  tryLoad();
}

export function setupHeroVideo() {
  if (prefersReducedMotion()) return;

  const video = document.querySelector("vds-hero .hero-video");
  if (!video) return;

  scheduleAfterLoad(() => attachHeroVideo(video));
}
