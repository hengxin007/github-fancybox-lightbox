// ==UserScript==
// @name         GitHub Markdown 图片灯箱 (Fancybox)
// @namespace    https://github.com/hengxin007/github-fancybox-lightbox
// @version      1.0.0
// @description  点击 GitHub README / Issue / PR / Wiki 中的图片时用 Fancybox 灯箱预览，不再跳转原图页；自动放行徽章与外链图片
// @author       hengxin007
// @license      MIT
// @homepageURL  https://github.com/hengxin007/github-fancybox-lightbox
// @supportURL   https://github.com/hengxin007/github-fancybox-lightbox/issues
// @updateURL    https://raw.githubusercontent.com/hengxin007/github-fancybox-lightbox/main/github-fancybox-lightbox.user.js
// @downloadURL  https://raw.githubusercontent.com/hengxin007/github-fancybox-lightbox/main/github-fancybox-lightbox.user.js
// @match        https://github.com/*
// @icon         https://github.githubassets.com/favicons/favicon.svg
// @require      https://cdn.jsdelivr.net/npm/@fancyapps/ui@5.0/dist/fancybox/fancybox.umd.js
// @resource     FANCYBOX_CSS https://cdn.jsdelivr.net/npm/@fancyapps/ui@5.0/dist/fancybox/fancybox.css
// @grant        GM_addStyle
// @grant        GM_getResourceText
// @run-at       document-end
// ==/UserScript==

(function () {
  'use strict';

  const FancyboxLib =
    window.Fancybox ||
    globalThis.Fancybox ||
    (typeof Fancybox !== 'undefined' ? Fancybox : null);

  if (!FancyboxLib) {
    console.warn('[GitHub Lightbox] Fancybox 加载失败，请检查网络或 CDN 是否可访问。');
    return;
  }

  // 通过 GM_addStyle 注入样式，绕过 GitHub 的 CSP 限制
  GM_addStyle(GM_getResourceText('FANCYBOX_CSS'));
  GM_addStyle(`
    .fancybox__container {
      z-index: 99999 !important;
    }
    /* 让透明底 PNG / SVG 跟随 GitHub 当前亮暗主题，避免黑字架构图在黑底下看不清 */
    .fancybox__slide .f-panzoom__content {
      background-color: var(--bgColor-default, var(--color-canvas-default, transparent));
      border-radius: 4px;
    }
  `);

  const CONTAINER_SELECTOR = '.markdown-body';
  const IMAGE_EXT_RE = /\.(png|jpe?g|gif|webp|svg|avif|bmp|ico|tiff?)(\?.*|#.*)?$/i;

  const GITHUB_IMAGE_HOSTS = new Set([
    'camo.githubusercontent.com',
    'raw.githubusercontent.com',
    'user-images.githubusercontent.com',
    'private-user-images.githubusercontent.com',
    'avatars.githubusercontent.com',
  ]);

  const BADGE_URL_PATTERNS = [
    /(^|\.)shields\.io\b/i,
    /(^|\.)badgen\.net\b/i,
    /(^|\.)badge\.fury\.io\b/i,
    /(^|\.)forthebadge\.com\b/i,
    /(^|\.)codecov\.io\b/i,
    /(^|\.)coveralls\.io\b/i,
    /komarev\.com\/ghpvc/i,
    /visitor-badge/i,
    /hits\.seeyoufarm\.com/i,
    /\/actions\/workflows\/.+\/badge\.svg/i,
    /\/badge\.svg(\?|$)/i,
    /githubassets\.com\/images\/icons\/emoji/i,
  ];

  function getImageSrc(img) {
    return img.currentSrc || img.src || img.getAttribute('src') || '';
  }

  function isBadgeOrIcon(img) {
    if (img.closest('g-emoji') || img.classList.contains('emoji')) {
      return true;
    }

    const urlsToCheck = [getImageSrc(img), img.dataset.canonicalSrc || ''];
    if (urlsToCheck.some((u) => u && BADGE_URL_PATTERNS.some((re) => re.test(u)))) {
      return true;
    }

    // 过滤极小的行内图标（如 16x16 / 24x24 小图标）
    if (
      img.complete &&
      img.naturalWidth > 0 &&
      img.naturalWidth <= 32 &&
      img.naturalHeight <= 32
    ) {
      return true;
    }

    return false;
  }

  // 判断外层 <a> 是 GitHub 自动包裹的原图链接，还是作者手动加的跳转外链
  function isImageLink(link, img) {
    const href = link.href;
    if (!href) return true;

    const imgSrc = getImageSrc(img);
    const canonicalSrc = img.dataset.canonicalSrc || '';
    if (href === imgSrc || (canonicalSrc && href === canonicalSrc)) {
      return true;
    }

    try {
      const url = new URL(href);

      if (GITHUB_IMAGE_HOSTS.has(url.hostname)) {
        return true;
      }

      // GitHub 附件 / blob 原图页
      if (url.hostname === 'github.com') {
        if (
          url.pathname.startsWith('/user-attachments/assets/') ||
          /^\/[^/]+\/[^/]+\/assets\//.test(url.pathname)
        ) {
          return true;
        }
        if (
          /^\/[^/]+\/[^/]+\/(blob|raw)\//.test(url.pathname) &&
          IMAGE_EXT_RE.test(url.pathname)
        ) {
          return true;
        }
      }

      if (IMAGE_EXT_RE.test(url.pathname)) {
        return true;
      }
    } catch {
      return false;
    }

    return false;
  }

  function isPreviewableImage(img) {
    if (!(img instanceof HTMLImageElement)) return false;
    if (!img.closest(CONTAINER_SELECTOR)) return false;
    if (!getImageSrc(img)) return false;
    if (isBadgeOrIcon(img)) return false;

    const link = img.closest('a[href]');
    if (link && !isImageLink(link, img)) {
      return false;
    }

    return true;
  }

  // 鼠标悬停时显示放大镜指针
  document.addEventListener(
    'mouseover',
    (e) => {
      const img = e.target;
      if (img instanceof HTMLImageElement && isPreviewableImage(img)) {
        img.style.cursor = 'zoom-in';
      }
    },
    { passive: true }
  );

  // 捕获阶段拦截点击，避免 GitHub 默认跳转到 /blob/ 原图页
  document.addEventListener(
    'click',
    (e) => {
      // 按住 Ctrl / Cmd / Shift 或非左键点击时，保留原生新标签打开行为
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) {
        return;
      }

      const img = e.target;
      if (!(img instanceof HTMLImageElement) || !isPreviewableImage(img)) {
        return;
      }

      const container = img.closest(CONTAINER_SELECTOR);
      if (!container) return;

      e.preventDefault();
      e.stopPropagation();

      // 收集当前 Markdown 区域内所有可预览图片，组成相册支持左右切换
      const allImgs = Array.from(container.querySelectorAll('img')).filter(isPreviewableImage);
      const startIndex = Math.max(0, allImgs.indexOf(img));

      const slides = allImgs.map((el) => {
        const src = getImageSrc(el);
        return {
          src,
          thumb: src,
          downloadSrc: src,
          type: 'image', // 强制按图片解析，兼容 GitHub 无后缀的 assets / camo 链接
          caption: el.alt || el.title || '',
        };
      });

      FancyboxLib.show(slides, {
        startIndex,
        Hash: false, // 不修改 URL hash，避免影响 GitHub 锚点和返回历史
        wheel: 'zoom', // 鼠标滚轮直接缩放图片
        Images: {
          Panzoom: {
            maxScale: 4,
          },
        },
        Toolbar: {
          display: {
            left: ['infobar'],
            middle: ['zoomIn', 'zoomOut', 'toggle1to1', 'rotateCCW', 'rotateCW', 'flipX', 'flipY'],
            right: ['slideshow', 'thumbs', 'download', 'close'],
          },
        },
      });
    },
    true
  );

  // GitHub 页面跳转（如按浏览器后退）时自动关闭灯箱
  document.addEventListener('turbo:before-visit', () => {
    FancyboxLib.close();
  });
})();
