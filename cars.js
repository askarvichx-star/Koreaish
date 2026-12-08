import {
  fetchSectionItems,
  createSectionItem,
  deleteSectionItem
} from "./lib.js";

const SECTION = "cars";

export async function getCars() {
  return fetchSectionItems(SECTION);
}

export async function addCar(car) {
  return createSectionItem(SECTION, {
    title: car.title || "",
    brand: car.brand || "",
    model: car.model || "",
    year: Number(car.year) || null,
    price: Number(car.price) || 0,
    currency: car.currency || "KRW",
    mileage: Number(car.mileage) || 0,
    fuel: car.fuel || "",
    transmission: car.transmission || "",
    location: car.location || "",
    status: car.status || "active",
    notes: car.notes || ""
  });
}

export async function removeCar(id) {
  return deleteSectionItem(SECTION, id);
}
