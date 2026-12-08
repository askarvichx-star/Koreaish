// library.js — Kutubxona moduli (Sotuv, Ijara, Bepul o'qishga)

import {
  compressManyImages,
  loadLocalList,
  saveLocalList,
  sanitizePhone
} from "./lib.js";

const LIBRARY_STORAGE_KEY = "koreaish_library_books_v1";

export const LIBRARY_MODES = [
  "Barchasi",
  "Sotiladi",
  "Ijaraga beriladi",
  "Bepul o‘qishga"
];

export const DEFAULT_BOOKS = [
  {
    id: "book-1",
    title: "Koreys tili (TOPIK) lug‘at va grammatika to‘plami",
    mode: "Ijaraga beriladi",
    priceLabel: "4,000 KRW / hafta",
    city: "Gyeongsan / Daegu",
    contact_name: "Kitobsevar",
    phone: "+821041013305",
    description: "O‘qish va imtihonga tayyorlanish uchun qulay. Haftalik yoki oylik ijaraga beriladi.",
    photos: [
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=75"
    ],
    isUserAdded: false
  },
  {
    id: "book-2",
    title: "Biznes va amaliy savdo kitobi",
    mode: "Bepul o‘qishga",
    priceLabel: "Bepul (O‘qishga)",
    city: "Daegu",
    contact_name: "Akmal",
    phone: "+821041013306",
    description: "Bekorga o‘qib turishga beriladi. O‘qib bo‘lgach qaytarib bersangiz kifoya.",
    photos: [
      "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=900&q=75"
    ],
    isUserAdded: false
  },
  {
    id: "book-3",
    title: "Avtomexanika va texnik ma’lumotnoma",
    mode: "Sotiladi",
    priceLabel: "12,000 KRW",
    city: "Gyeongsan",
    contact_name: "Korea_avtoo",
    phone: "+821041013301",
    description: "Holati yaxshi, sahifalari butun. Qo‘lda topshirish yoki pochta orqali.",
    photos: [
      "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=900&q=75"
    ],
    isUserAdded: false
  }
];

export class LibraryModule {
  constructor({ onOpenDetail, onCountChange }) {
    this.onOpenDetail = onOpenDetail;
    this.onCountChange = onCountChange;
    this.userBooks = loadLocalList(LIBRARY_STORAGE_KEY);
    this.pendingPhotos = [];
  }

  getAllBooks() {
    return [...this.userBooks, ...DEFAULT_BOOKS];
  }

  getFilteredBooks({ mode = "Barchasi", query = "" } = {}) {
    const q = query.trim().toLowerCase();
    return this.getAllBooks().filter((book) => {
      const modeOk = mode === "Barchasi" || book.mode === mode;
      if (!modeOk) return false;
      if (!q) return true;
      return [book.title, book.mode, book.priceLabel, book.city, book.contact_name, book.description]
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

  addBook({ title, mode, priceLabel, city, contactName, phone, description }) {
    const cleanMode = mode || "Sotiladi";
    const resolvedPrice =
      cleanMode === "Bepul o‘qishga"
        ? priceLabel?.trim() || "Bepul (O‘qishga)"
        : priceLabel?.trim() || "Kelishiladi";

    const newBook = {
      id: "book-" + Date.now(),
      title: title.trim(),
      mode: cleanMode,
      priceLabel: resolvedPrice,
      city: city.trim(),
      contact_name: contactName?.trim() || "Kitob egasi",
      phone: phone.trim(),
      description: description.trim(),
      photos: this.pendingPhotos.length
        ? [...this.pendingPhotos]
        : ["https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=75"],
      isUserAdded: true
    };

    this.userBooks.unshift(newBook);
    saveLocalList(LIBRARY_STORAGE_KEY, this.userBooks);
    this.pendingPhotos = [];
    return newBook;
  }

  deleteBook(id) {
    this.userBooks = this.userBooks.filter((b) => b.id !== id);
    saveLocalList(LIBRARY_STORAGE_KEY, this.userBooks);
  }

  renderList(containerEl, options = {}) {
    const list = this.getFilteredBooks(options);
    if (typeof this.onCountChange === "function") {
      this.onCountChange(`${list.length} ta kitob`);
    }

    if (!list.length) {
      containerEl.innerHTML = `<div class="empty">Mos kitob e'loni topilmadi.</div>`;
      return;
    }

    containerEl.innerHTML = list
      .map((book) => {
        const photos = Array.isArray(book.photos) && book.photos.length ? book.photos : [];
        const cover = photos[0] || "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=75";
        const telHref = `tel:${sanitizePhone(book.phone)}`;

        return `
          <article class="media-card" data-book-id="${book.id}">
            <div class="cover-wrap">
              <img class="cover-img" src="${cover}" alt="${book.title}" loading="lazy" />
              <div class="photo-count">📷 ${Math.max(photos.length, 1)} rasm</div>
            </div>
            <div class="card-body">
              <div class="stats-bar">
                <div class="price-main">${book.priceLabel}</div>
                <div class="pills">
                  <span class="pill">📚 ${book.mode}</span>
                  <span class="pill">📍 ${book.city}</span>
                </div>
              </div>
              <div class="card-top">
                <div class="card-title">${book.title}</div>
                <div class="badge">${book.mode}</div>
              </div>
              <div class="desc">${book.description}</div>
              <div class="contact-box">
                <span>👤 ${book.contact_name || "Kitob egasi"}</span>
                <span>📞 ${book.phone || ""}</span>
              </div>
              <div class="actions-row">
                <a href="${telHref}" class="btn-contact" data-stop="1">Bog‘lanish</a>
                ${
                  book.isUserAdded
                    ? `<button type="button" class="btn-delete" data-del-book="${book.id}" data-stop="1">O‘chirish</button>`
                    : ""
                }
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    containerEl.onclick = (e) => {
      const delBtn = e.target.closest("[data-del-book]");
      if (delBtn) {
        e.stopPropagation();
        this.deleteBook(delBtn.dataset.delBook);
        this.renderList(containerEl, options);
        return;
      }

      if (e.target.closest('[data-stop="1"]')) return;

      const card = e.target.closest("[data-book-id]");
      if (card && typeof this.onOpenDetail === "function") {
        const found = this.getAllBooks().find((b) => b.id === card.dataset.bookId);
        if (found) {
          this.onOpenDetail({
            title: found.title,
            price: found.priceLabel,
            pills: [`📚 ${found.mode}`, `📍 ${found.city}`],
            locationText: `📍 Hudud: ${found.city}`,
            description: found.description,
            sellerText: `👤 ${found.contact_name || "Kitob egasi"}`,
            phone: found.phone,
            photos: found.photos
          });
        }
      }
    };
  }
}
