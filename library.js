import {
  fetchSectionItems,
  createSectionItem,
  deleteSectionItem
} from "./lib.js";

const SECTION = "library";

export async function getLibraryItems() {
  return fetchSectionItems(SECTION);
}

export async function addLibraryItem(entry) {
  return createSectionItem(SECTION, {
    title: entry.title || "",
    category: entry.category || "guide",
    summary: entry.summary || "",
    content: entry.content || "",
    tags: Array.isArray(entry.tags) ? entry.tags : [],
    status: entry.status || "published"
  });
}

export async function removeLibraryItem(id) {
  return deleteSectionItem(SECTION, id);
}
