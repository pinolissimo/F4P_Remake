/**
 * F4P homepage posts section — news or events slider with distinct styling.
 */
import "../src/components/editorial/vds-posts-slider/vds-posts-slider.js";
import { getPosts } from "../src/core/data/VDSDataService.js";

const META = {
  news: {
    sectionClass: "f4p-section--news",
    eyebrow: "News",
    title: "Latest News",
    cta: "View all news",
    href: "news.html",
    btnClass: "f4p-btn--news",
    filter: (p) => p.categoryId === "news",
    limit: 9,
    autoplayMs: "5000",
  },
  events: {
    sectionClass: "f4p-section--events",
    eyebrow: "Events & External",
    title: "Events",
    cta: "View all events",
    href: "events.html",
    btnClass: "f4p-btn--events",
    filter: (p) => p.categoryId === "events" || p.categoryId === "external",
    limit: 6,
    autoplayMs: "6000",
  },
};

function categoryLabel(post) {
  if (post.categoryId === "external") return "Events External";
  if (post.categoryId === "events") return "Events";
  return "News";
}

function enrichPost(post) {
  return { ...post, category: categoryLabel(post) };
}

class F4pPostsSection extends HTMLElement {
  async connectedCallback() {
    const variant = this.getAttribute("variant") || "news";
    const meta = META[variant] || META.news;
    const alt = variant === "events" ? " f4p-section--alt" : "";

    this.className = `f4p-section f4p-posts-section ${meta.sectionClass}${alt}`;

    this.innerHTML = `
      <div class="vds-container">
        <header class="f4p-section-head">
          <span class="f4p-section-eyebrow">${meta.eyebrow}</span>
          <h2>${meta.title}</h2>
        </header>
        <vds-posts-slider hide-header visible="4" variant="${variant}" autoplay autoplay-ms="${meta.autoplayMs}"></vds-posts-slider>
        <p class="f4p-section-cta">
          <a class="f4p-btn ${meta.btnClass}" href="${meta.href}">${meta.cta}</a>
        </p>
      </div>`;

    await customElements.whenDefined("vds-posts-slider");
    const slider = this.querySelector("vds-posts-slider");
    if (!slider) return;

    try {
      const all = await getPosts();
      slider.posts = all.filter(meta.filter).slice(0, meta.limit).map(enrichPost);
    } catch (err) {
      console.warn("[f4p-posts-section] posts unavailable:", err?.message || err);
    }
  }
}

if (!customElements.get("f4p-posts-section")) {
  customElements.define("f4p-posts-section", F4pPostsSection);
}
