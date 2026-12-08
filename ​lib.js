// lib.js — Barcha modullar uchun universal kutubxona

export const KOREA_CITIES = [
  { name: "Butun Koreya", lat: 36.3504, lng: 127.8500, zoom: 7 },
  { name: "Seoul", lat: 37.5665, lng: 126.9780, zoom: 10 },
  { name: "Incheon", lat: 37.4563, lng: 126.7052, zoom: 10 },
  { name: "Gyeonggi (Suwon)", lat: 37.2636, lng: 127.0286, zoom: 9 },
  { name: "Daejeon", lat: 36.3504, lng: 127.3845, zoom: 10 },
  { name: "Gwangju", lat: 35.1595, lng: 126.8526, zoom: 10 },
  { name: "Daegu", lat: 35.8714, lng: 128.6014, zoom: 10 },
  { name: "Gyeongsan", lat: 35.8251, lng: 128.7415, zoom: 11 },
  { name: "Busan", lat: 35.1796, lng: 129.0756, zoom: 10 },
  { name: "Ulsan", lat: 35.5384, lng: 129.3114, zoom: 10 },
  { name: "Pohang", lat: 36.0190, lng: 129.3435, zoom: 10 },
  { name: "Changwon", lat: 35.2281, lng: 128.6811, zoom: 10 },
  { name: "Jeonju", lat: 35.8242, lng: 127.1480, zoom: 10 },
  { name: "Cheonan", lat: 36.8151, lng: 127.1139, zoom: 10 },
  { name: "Jeju", lat: 33.4996, lng: 126.5312, zoom: 9 }
];

export function haversineKm(lat1, lon1, lat2, lon2) {
  if ([lat1, lon1, lat2, lon2].some((n) => typeof n !== "number" || Number.isNaN(n))) return 0;
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function compressImage(file, maxWidth = 900, quality = 0.72) {
  return new Promise((resolve) => {
    if (!file || !file.type?.startsWith("image/")) return resolve(null);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / (img.width || maxWidth));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round((img.width || maxWidth) * scale));
        canvas.height = Math.max(1, Math.round((img.height || maxWidth) * scale));
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => resolve(null);
      img.src = ev.target.result;
    };
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

export async function compressManyImages(fileList, maxCount = 6, maxWidth = 900, quality = 0.72) {
  const files = Array.from(fileList || []).slice(0, maxCount);
  const results = [];
  for (const file of files) {
    const compressed = await compressImage(file, maxWidth, quality);
    if (compressed) results.push(compressed);
  }
  return results;
}

export function loadLocalList(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
    return true;
  } catch {
    if (Array.isArray(list) && list.length > 1) {
      list.pop();
      try {
        localStorage.setItem(key, JSON.stringify(list));
        return true;
      } catch {
        return false;
      }
    }
    return false;
  }
}

export function sanitizePhone(phone) {
  return String(phone || "").replace(/[^\d+]/g, "");
}
