// @ts-check
// Docusaurus config for Priyansh Singhal's AI notes site.
// Served at https://notes.priyanshsinghal.com

import { themes as prismThemes } from "prism-react-renderer";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const PORTFOLIO_URL = "https://priyanshsinghal.com";

// The deploy host builds from a shallow clone, so Docusaurus's own git-history-based
// sitemap lastmod would read the same one date for every page. `page-dates.json` is
// generated locally (full clone) by lib/shared-infrastructure/job-30/page_dates.py and
// committed here instead, then read back in below to set a real per-page lastmod.
const __dirname = dirname(fileURLToPath(import.meta.url));
const PAGE_DATES = JSON.parse(
  readFileSync(join(__dirname, "scripts", "page-dates.json"), "utf8"),
);

function lastmodForSitemapItem(item, siteConfig) {
  const routePath = item.url
    .slice(siteConfig.url.length)
    .replace(/^\/+/, "")
    .replace(/\/+$/, "");
  return PAGE_DATES[`${routePath}.md`] ?? item.lastmod ?? null;
}

// Transformers.js (used by the in-browser RAG bot) pulls in Node-only native
// deps (sharp, onnxruntime-node) that webpack tries — and fails — to bundle.
// This plugin tells webpack to ignore them in the browser build; the browser
// uses the WASM/web backend at runtime instead.
function ignoreNodeOnlyDeps() {
  return {
    name: "ignore-node-only-deps",
    configureWebpack(_config, isServer) {
      return {
        resolve: {
          alias: {
            sharp: false,
            "onnxruntime-node": false,
          },
          fallback: {
            sharp: false,
            "onnxruntime-node": false,
            fs: false,
            path: false,
            crypto: false,
          },
        },
        // On the SSR build, never bundle Transformers.js (it's browser-only,
        // loaded dynamically at runtime). This keeps sharp's native binaries
        // out of the server compile entirely.
        externals: isServer
          ? [
              ({ request }, callback) => {
                if (
                  request === "@huggingface/transformers" ||
                  request === "sharp" ||
                  request === "onnxruntime-node"
                ) {
                  return callback(null, "commonjs " + request);
                }
                callback();
              },
            ]
          : [],
      };
    },
  };
}

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: "Priyansh's AI Notes",
  tagline:
    "Learning AI in the open — RAG, LLMs, agents, and the mistakes along the way.",
  favicon: "img/logo.svg",

  url: "https://notes.priyanshsinghal.com",
  baseUrl: "/",

  organizationName: "priyansh",
  projectName: "ai-notes",

  plugins: [ignoreNodeOnlyDeps],

  // Mermaid diagrams in markdown (```mermaid fences).
  // Requires: npm install @docusaurus/theme-mermaid
  markdown: { mermaid: true },
  themes: ["@docusaurus/theme-mermaid"],

  onBrokenLinks: "warn",
  onBrokenMarkdownLinks: "warn",

  // Match the portfolio's typography: Inter (body) + JetBrains Mono (code).
  headTags: [
    {
      tagName: "script",
      attributes: { type: "application/ld+json" },
      innerHTML: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: "Priyansh's AI Notes",
        url: "https://notes.priyanshsinghal.com",
        description: "Open AI engineering notes -- RAG, agents, LLMs, prompting, and production.",
        author: {
          "@type": "Person",
          name: "Priyansh Singhal",
          url: "https://priyanshsinghal.com",
          sameAs: [
            "https://github.com/priyansh18",
            "https://www.linkedin.com/in/priyanshsinghal/",
            "https://x.com/priyansh_s18",
          ],
        },
      }),
    },
    {
      tagName: "link",
      attributes: { rel: "preconnect", href: "https://fonts.googleapis.com" },
    },
    {
      tagName: "link",
      attributes: {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossorigin: "anonymous",
      },
    },
    {
      tagName: "link",
      attributes: {
        rel: "stylesheet",
        href:
          "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500&display=swap",
      },
    },
  ],

  i18n: {
    defaultLocale: "en",
    locales: ["en"],
  },

  presets: [
    [
      "classic",
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          sidebarPath: "./sidebars.js",
          routeBasePath: "docs",
          // "Edit this page" → your GitHub repo (update the path if needed).
          editUrl:
            "https://github.com/priyansh18/PortfolioNew/tree/main/notes/",
          showLastUpdateTime: false,
          // Hide sections that are written but not yet "studied/published".
          // These pages still live in the repo, but are NOT built into public
          // routes — so visitors can't reach them by guessing the URL. To
          // publish a section: remove its line here AND restore it in sidebars.js.
          exclude: ["llm-basics/**", "calling-models/**", "prompting/**"],
        },
        blog: false,
        // Private, free analytics (GA4). Same property as the portfolio; the
        // hostname dimension separates the two sites. IP anonymised, no ads
        // features, no user ids.
        gtag: {
          trackingID: "G-TXET8B5D8Z",
          anonymizeIP: true,
        },
        theme: {
          customCss: "./src/css/custom.css",
        },
        sitemap: {
          changefreq: "weekly",
          priority: 0.5,
          ignorePatterns: ["/docs/tags/**"],
          lastmod: "date",
          createSitemapItems: async ({ defaultCreateSitemapItems, ...params }) => {
            const items = await defaultCreateSitemapItems(params);
            return items.map((item) => ({
              ...item,
              lastmod: lastmodForSitemapItem(item, params.siteConfig),
            }));
          },
        },
      }),
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      image: "img/social-card.png",
      metadata: [
        { name: "twitter:title", content: "Priyansh's AI Notes" },
        { name: "twitter:description", content: "Open AI engineering notes -- RAG, agents, LLMs, prompting, and production. Free for everyone." },
        { name: "twitter:site", content: "@priyansh_s18" },
        { name: "twitter:creator", content: "@priyansh_s18" },
      ],
      colorMode: {
        defaultMode: "dark",
        respectPrefersColorScheme: true,
      },
      mermaid: {
        theme: { light: "neutral", dark: "dark" },
      },
      navbar: {
        title: "Priyansh's Notes",
        logo: {
          alt: "AI Notes",
          src: "img/avatar.png",
          style: { borderRadius: "50%" },
        },
        items: [
          // Right side
          {
            href: PORTFOLIO_URL,
            label: "Portfolio",
            position: "right",
            className: "navbar-portfolio-cta",
          },
          {
            href: "https://github.com/priyansh18",
            position: "right",
            className: "header-social-link header-github-link",
            "aria-label": "GitHub",
          },
          {
            href: "https://www.linkedin.com/in/priyanshsinghal/",
            position: "right",
            className: "header-social-link header-linkedin-link",
            "aria-label": "LinkedIn",
          },
          {
            href: "https://x.com/priyansh_s18",
            position: "right",
            className: "header-social-link header-twitter-link",
            "aria-label": "Twitter / X",
          },
        ],
      },
      // Footer is rendered by our custom swizzled component
      footer: undefined,
      prism: {
        theme: prismThemes.github,
        darkTheme: prismThemes.dracula,
        additionalLanguages: ["python", "bash", "json"],
      },
    }),
};

export default config;
