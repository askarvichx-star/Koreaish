// cars.js — Mashinalar moduli

import {
  compressManyImages,
  loadLocalList,
  saveLocalList,
  formatYear,
  formatMileage,
  sanitizePhone
} from "./lib.js";

const CARS_STORAGE_KEY = "koreaish_cars_mod_v1";

export const CAR_CATEGORIES = [
  "Barchasi",
  "Sedan",
  "Krossover",
  "Yuk mashinasi",
  "Mikroavtobus",
  "Ixcham"
];

export const DEFAULT_CARS = [
  {
    id: "car-1",
    title: "Hyundai Grandeur HG240",
    price: "6,800,000 KRW",
    year: "2014 yil",
    mileage: "142,000 km",
    category: "Sedan",
    location: "Gyeongsan / Daegu",
    description: "Benzin · Avtomat. Dvigatel va yurish qismi ko‘rilgan, eksport va ichki bozorga mos.",
    contact_name: "Korea_avtoo",
    phone: "+821041013301",
    photos: [
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=75"
    ],
    isUserAdded: false
  }
];

export class CarsModule {
  constructor({ onOpenDetail, onCountChange }) {
    this.onOpenDetail = onOpenDetail;
    this.onCountChange = onCountChange;
    this.userCars = loadLocalList(CARS_STORAGE_KEY);
    this.pendingPhotos = [];
  }

  getAllCars() {
    return [...this.userCars, ...DEFAULT_CARS];
  }

  getFilteredCars({ category = "Barchasi", query = "" } = {}) {
    const q = query.trim().toLowerCase();
    return this.getAllCars().filter((car) => {
      const catOk = category === "Barchasi" || car.category === category;
      if (!catOk) return false;
      if (!q) return true;
      return [car.title, car.price, car.year, car.mileage, car.location, car.category, car.description]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }

  async handlePhotoInput(files) {
    this.pendingPhotos = await compressManyImages(files, 6, 900, 0.72);
    return this.pendingPhotos;
  }

  addCar({ title, price, year, mileage, category, location, contactName, phone, description }) {
    const newCar = {
      id: "car-" + Date.now(),
      title: title.trim(),
      price: price.trim(),
      year: year.trim(),
      mileage: mileage.trim(),
      category: category || "Sedan",
      location: location.trim(),
      contact_name: contactName?.trim() || "Sotuvchi",
      phone: phone.trim(),
      description: description.trim(),
      photos: this.pendingPhotos.length
        ? [...this.pendingPhotos]
        : ["https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=900&q=75"],
      isUserAdded: true
    };

    this.userCars.unshift(newCar);
    saveLocalList(CARS_STORAGE_KEY, this.userCars);
    this.pendingPhotos = [];
    return newCar;
  }

  deleteCar(id) {
    this.userCars = this.userCars.filter((c) => c.id !== id);
    saveLocalList(CARS_STORAGE_KEY, this.userCars);
  }

  renderList(containerEl, options = {}) {
    const list = this.getFilteredCars(options);
    if (typeof this.onCountChange === "function") {
      this.onCountChange(`${list.length} ta mashina`);
    }

    if (!list.length) {
      containerEl.innerHTML = `<div class="empty">Mos mashina topilmadi.</div>`;
      return;
    }

    containerEl.innerHTML = list
      .map((car) => {
        const photos = Array.isArray(car.photos) && car.photos.length ? car.photos : [];
        const cover = photos[0] || "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=900&q=75";
        const telHref = `tel:${sanitizePhone(car.phone)}`;

        return `
          <article class="media-card" data-car-id="${car.id}">
            <div class="cover-wrap">
              <img class="cover-img" src="${cover}" alt="${car.title}" loading="lazy" />
              <div class="photo-count">📷 ${Math.max(photos.length, 1)} rasm</div>
            </div>
            <div class="card-body">
              <div class="stats-bar">
                <div class="price-main">${car.price}</div>
                <div class="pills">
                  <span class="pill">📅 ${formatYear(car.year)}</span>
                  <span class="pill">🛣️ ${formatMileage(car.mileage)}</span>
                </div>
              </div>
              <div class="card-top">
                <div class="card-title">${car.title}</div>
                <div class="badge">${car.category || "Avto"}</div>
              </div>
              <div class="meta">📍 ${car.location} · 👤 ${car.contact_name || "Sotuvchi"}</div>
              <div class="actions-row">
                <a href="${telHref}" class="btn-contact" data-stop="1">Bog‘lanish</a>
                ${
                  car.isUserAdded
                    ? `<button type="button" class="btn-delete" data-del-car="${car.id}" data-stop="1">O‘chirish</button>`
                    : ""
                }
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    containerEl.onclick = (e) => {
      const delBtn = e.target.closest("[data-del-car]");
      if (delBtn) {
        e.stopPropagation();
        this.deleteCar(delBtn.dataset.delCar);
        this.renderList(containerEl, options);
        return;
      }

      if (e.target.closest('[data-stop="1"]')) return;

      const card = e.target.closest("[data-car-id]");
      if (card && typeof this.onOpenDetail === "function") {
        const found = this.getAllCars().find((c) => c.id === card.dataset.carId);
        if (found) {
          this.onOpenDetail({
            title: found.title,
            price: found.price,
            pills: [
              `📅 ${formatYear(found.year)}`,
              `🛣️ ${formatMileage(found.mileage)}`,
              `🏷️ ${found.category}`
            ],
            locationText: `📍 ${found.location}`,
            description: found.description,
            sellerText: `👤 ${found.contact_name || "Sotuvchi"}`,
            phone: found.phone,
            photos: found.photos
          });
        }
      }
    };
  }
}
