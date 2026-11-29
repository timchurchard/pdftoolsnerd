import { describe, expect, it } from "vitest";
import { en } from "./content/en";

const tools = Object.values(en.tools);

describe("PDF Tools Nerd content", () => {
  it("has slug-shaped ids that match their key", () => {
    for (const [key, tool] of Object.entries(en.tools)) {
      expect(tool.id, key).toBe(key);
      expect(key, key).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it("links only to tools that exist", () => {
    const ids = new Set(tools.map((t) => t.id));
    for (const tool of tools) {
      for (const id of tool.related) expect(ids, `${tool.id} -> ${id}`).toContain(id);
    }
    for (const id of en.popularTools) expect(ids, id).toContain(id);
    for (const hub of Object.values(en.hubs)) {
      for (const id of hub.toolIds) expect(ids, `${hub.id} -> ${id}`).toContain(id);
    }
    for (const entry of en.converter.canDo) expect(ids, entry.toolId).toContain(entry.toolId);
  });

  it("gives every page a real title and description", () => {
    const pages: { id: string; title: string; metaDescription: string }[] = [
      ...tools.map((t) => ({ id: t.id, title: t.title, metaDescription: t.metaDescription })),
      ...Object.values(en.hubs).map((h) => ({ id: h.id, title: h.title, metaDescription: h.metaDescription })),
      { id: "home", title: en.site.homeTitle, metaDescription: en.site.homeDescription },
      { id: "converter", title: en.converter.title, metaDescription: en.converter.metaDescription },
    ];
    for (const p of pages) {
      expect(p.title.length, `${p.id} title`).toBeGreaterThan(15);
      expect(p.title.length, `${p.id} title`).toBeLessThanOrEqual(70);
      expect(p.metaDescription.length, `${p.id} description`).toBeGreaterThan(60);
      expect(p.metaDescription.length, `${p.id} description`).toBeLessThanOrEqual(165);
    }
  });

  it("keeps the how-to steps and honesty notes honest", () => {
    for (const tool of tools) {
      expect(tool.steps.length, `${tool.id} steps`).toBeGreaterThanOrEqual(3);
      expect(tool.steps.length, `${tool.id} steps`).toBeLessThanOrEqual(5);
      expect(tool.notesHtml.length, `${tool.id} notes`).toBeGreaterThanOrEqual(2);
      expect(tool.faqs.length, `${tool.id} faqs`).toBeGreaterThanOrEqual(3);
      for (const f of tool.faqs) expect(f.aHtml.length).toBeGreaterThan(30);
    }
  });

  it("says the files never leave the device on every tool page", () => {
    for (const tool of tools) {
      const all = [tool.subheading, ...tool.notesHtml, ...tool.faqs.map((f) => f.aHtml)].join(" ").toLowerCase();
      expect(all, tool.id).toMatch(/never leave your device|no upload|still works/);
    }
  });
});
