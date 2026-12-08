// used.js — Ishlatilgan buyumlar va Butun Koreya xaritasi moduli

import {
  compressManyImages,
  loadLocalList,
  saveLocalList,
  haversineKm,
  sanitizePhone
} from "./lib.js";

const USED_STORAGE_KEY = "koreaish_used_mod_v1";

export const USED_CATEGORIES = [
  "Barchasi",
  "Avto qism",
  "Elektronika",
  "Asbob-uskuna",
  "Uy-ro‘zg‘or",
  "Boshqa"
];

export const DEFAULT_USED = [
  {
    id: "used-1",
    title: "Avto fara va kuzov detallari to‘plami",
    price: "220,000 KRW",
    condition: "Yaxshi ishlaydi",
    category: "Avto qism",
    city: "Gyeongsan",
    lat: 35.8251,
    lng: 128.7415,
    phone: "+821041013301",
    description: "Gyeongsan va Daegu atrofidagi xaridorlar uchun joyida ko‘rib olib ketish mumkin.",
    photos: ["https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=900&q=75"],
    isUserAdded: false
  },
  {
    id: "used-2",
    title: "Simsiz elektr asboblar to‘plami",
    price: "185,000 KRW",
    condition: "Deyarli yangi",
    category: "Asbob-uskuna",
    city: "Seoul",
    lat: 37.5665,
    lng: 126.9780,
    phone: "+821041013302",
    description: "Seoul hududida tekshirib olish mumkin.",
    photos: ["https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=900&q=75"],
    isUserAdded: false
  }
];

export class UsedModule {
  constructor({ onOpenDetail, onCountChange, getMapContext }) {
    this.onOpenDetail = onOpenDetail;
    this.onCountChange = onCountChange;
    this.getMapContext = getMapContext;
    this.userUsed = loadLocalList(USED_STORAGE_KEY);
    this.pendingPhotos = [];
  }

  getAllUsed() {
    return [...this.userUsed, ...DEFAULT_USED];
  }

  getFilteredUsed({ category = "Barchasi", query = "" } = {}) {
    const q = query.trim().toLowerCase();
    const { userCenter, maxRadiusKm } = typeof this.getMapContext === "function" 
      ? this.getMapContext() 
      : { userCenter: { lat: 35.8251, lng: 128.7415 }, maxRadiusKm: "all" };

    return this.getAllUsed()
      .map((item) => ({
        ...item,
        distKm: haversineKm(userCenter.lat, userCenter.lng, item.lat || 35.8251, item.lng || 128.7415)
      }))
      .filter((item) => {
        const catOk = category === "Barchasi" || item.category === category;
        const radOk = maxRadiusKm === "all" || item.distKm <= Number(maxRadiusKm);
        const qOk = !q || [item.title, item.price, item.city, item.condition, item.category, item.description].join(" ").toLowerCase().includes(q);
        return catOk && radOk && qOk;
      })
      .sort((a, b) => a.distKm - b.distKm);
  }

  async handlePhotoInput(files) {
    this.pendingPhotos = await compressManyImages(files, 6, 900, 0.72);
    return this.pendingPhotos;
  }

  addUsed({ title, price, condition, category, city, lat, lng, phone, description }) {
    const newItem = {
      id: "used-" + Date.now(),
      title: title.trim(),
      price: price.trim(),
      condition: condition || "Yaxshi ishlaydi",
      category: category || "Boshqa",
      city: city.trim(),
      lat: Number(lat) || 35.8251,
      lng: Number(lng) || 128.7415,
      phone: phone.trim(),
      description: description.trim(),
      photos: this.pendingPhotos.length
        ? [...this.pendingPhotos]
        : ["https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=900&q=75"],
      isUserAdded: true
    };

    this.userUsed.unshift(newItem);
    saveLocalList(USED_STORAGE_KEY, this.userUsed);
    this.pendingPhotos = [];
    return newItem;
  }

  deleteUsed(id) {
    this.userUsed = this.userUsed.filter((u) => u.id !== id);
    saveLocalList(USED_STORAGE_KEY, this.userUsed);
  }

  renderList(containerEl, options = {}) {
    const list = this.getFilteredUsed(options);
    if (typeof this.onCountChange === "function") {
      this.onCountChange(`${list.length} ta buyum`);
    }

    if (!list.length) {
      containerEl.innerHTML = `<div class="empty">Tanlangan hudud/masofada buyum topilmadi.</div>`;
      return list;
    }

    containerEl.innerHTML = list
      .map((item) => {
        const photos = Array.isArray(item.photos) && item.photos.length ? item.photos : [];
        const cover = photos[0] || "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=900&q=75";
        const telHref = `tel:${sanitizePhone(item.phone)}`;

        return `
          <article class="media-card" data-used-id="${item.id}">
            <div class="cover-wrap">
              <img class="cover-img" src="${cover}" alt="${item.title}" loading="lazy" />
              <div class="photo-count">📷 ${Math.max(photos.length, 1)} rasm</div>
            </div>
            <div class="card-body">
              <div class="stats-bar">
                <div class="price-main">${item.price}</div>
                <div class="pills">
                  <span class="pill">📍 ${item.city} (~${item.distKm.toFixed(1)} km)</span>
                  <span class="pill">${item.condition || "Ishlatilgan"}</span>
                </div>
              </div>
              <div class="card-top">
                <div class="card-title">${item.title}</div>
                <div class="badge">${item.category || "Buyum"}</div>
              </div>
              <div class="desc">${item.description}</div>
              <div class="actions-row">
                <a href="${telHref}" class="btn-contact" data-stop="1">Bog‘lanish</a>
                ${
                  item.isUserAdded
                    ? `<button type="button" class="btn-delete" data-del-used="${item.id}" data-stop="1">O‘chirish</button>`
                    : ""
                }
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    containerEl.onclick = (e) => {
      const delBtn = e.target.closest("[data-del-used]");
      if (delBtn) {
        e.stopPropagation();
        this.deleteUsed(delBtn.dataset.delUsed);
        this.renderList(containerEl, options);
        return;
      }

      if (e.target.closest('[data-stop="1"]')) return;

      const card = e.target.closest("[data-used-id]");
      if (card && typeof this.onOpenDetail === "function") {
        const found = this.getAllUsed().find((u) => u.id === card.dataset.usedId);
        if (found) {
          this.onOpenDetail({
            title: found.title,
            price: found.price,
            pills: [`📍 ${found.city}`, found.condition || "Ishlatilgan", `🏷️ ${found.category}`],
            locationText: `📍 Hudud: ${found.city} (Butun Koreya xaritasi)`,
            description: found.description,
            sellerText: `👤 Sotuvchi (${found.city})`,
            phone: found.phone,
            photos: found.photos
          });
        }
      }
    };

    return list;
  }
}
