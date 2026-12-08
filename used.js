import {
  fetchSectionItems,
  createSectionItem,
  deleteSectionItem
} from "./lib.js";

const SECTION = "used";

export async function getUsedItems() {
  return fetchSectionItems(SECTION);
}

export async function addUsedItem(item) {
  return createSectionItem(SECTION, {
    title: item.title || "",
    category: item.category || "general",
    condition: item.condition || "used",
    price: Number(item.price) || 0,
    currency: item.currency || "KRW",
    quantity: Number(item.quantity) || 1,
    location: item.location || "",
    status: item.status || "active",
    description: item.description || ""
  });
}

export async function removeUsedItem(id) {
  return deleteSectionItem(SECTION, id);
}
