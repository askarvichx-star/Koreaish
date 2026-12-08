export const SUPABASE_CONFIG = {
  url: "https://lzxczttrxpgfjddslcia.supabase.co",
  publishableKey: "Sb_publishable_MpCE3TUuzBsgBS0Z_tY4LA_1itl4u87",
  table: "listings",
  enabled: true
};

const LOCAL_PREFIX = "koreaish_cache_";

function localKey(section) {
  return `${LOCAL_PREFIX}${section}`;
}

export function readLocal(section) {
  try {
    const raw = localStorage.getItem(localKey(section));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function writeLocal(section, items) {
  try {
    localStorage.setItem(localKey(section), JSON.stringify(items));
  } catch {
    // storage to'lgan yoki bloklangan holatlar uchun
  }
}

export function isCloudEnabled() {
  return Boolean(
    SUPABASE_CONFIG.enabled &&
      SUPABASE_CONFIG.url &&
      SUPABASE_CONFIG.publishableKey
  );
}

function getHeaders() {
  return {
    apikey: SUPABASE_CONFIG.publishableKey,
    Authorization: `Bearer ${SUPABASE_CONFIG.publishableKey}`,
    "Content-Type": "application/json",
    Prefer: "return=representation"
  };
}

export async function fetchSectionItems(section) {
  const localItems = readLocal(section);

  if (!isCloudEnabled()) {
    return localItems;
  }

  try {
    const endpoint =
      `${SUPABASE_CONFIG.url}/rest/v1/${SUPABASE_CONFIG.table}` +
      `?section=eq.${encodeURIComponent(section)}&order=created_at.desc`;

    const res = await fetch(endpoint, {
      method: "GET",
      headers: getHeaders()
    });

    if (!res.ok) {
      throw new Error(`Supabase GET error: ${res.status}`);
    }

    const rows = await res.json();
    const items = Array.isArray(rows)
      ? rows.map((row) => ({
          id: row.id,
          createdAt: row.created_at,
          ...(row.payload || {})
        }))
      : [];

    writeLocal(section, items);
    return items;
  } catch (err) {
    console.warn(`[${section}] Cloud o'qishda muammo, localStorage ishlatildi:`, err);
    return localItems;
  }
}

export async function createSectionItem(section, itemData) {
  const id =
    itemData.id ||
    `${section}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  const payload = { ...itemData };
  delete payload.id;
  delete payload.createdAt;

  const newItem = {
    id,
    ...payload,
    createdAt: new Date().toISOString()
  };

  // Avval lokal keshni yangilaymiz
  const current = readLocal(section);
  writeLocal(section, [newItem, ...current]);

  if (!isCloudEnabled()) {
    return newItem;
  }

  try {
    const endpoint = `${SUPABASE_CONFIG.url}/rest/v1/${SUPABASE_CONFIG.table}`;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify([
        {
          id,
          section,
          payload
        }
      ])
    });

    if (!res.ok) {
      throw new Error(`Supabase POST error: ${res.status}`);
    }

    const rows = await res.json();
    const savedRow = Array.isArray(rows) && rows[0] ? rows[0] : null;

    return savedRow
      ? { id: savedRow.id, createdAt: savedRow.created_at, ...(savedRow.payload || payload) }
      : newItem;
  } catch (err) {
    console.warn(`[${section}] Cloud yozishda muammo, lokalda saqlandi:`, err);
    return newItem;
  }
}

export async function deleteSectionItem(section, id) {
  const filtered = readLocal(section).filter((item) => item.id !== id);
  writeLocal(section, filtered);

  if (!isCloudEnabled()) {
    return true;
  }

  try {
    const endpoint =
      `${SUPABASE_CONFIG.url}/rest/v1/${SUPABASE_CONFIG.table}` +
      `?id=eq.${encodeURIComponent(id)}&section=eq.${encodeURIComponent(section)}`;

    const res = await fetch(endpoint, {
      method: "DELETE",
      headers: getHeaders()
    });

    if (!res.ok) {
      throw new Error(`Supabase DELETE error: ${res.status}`);
    }

    return true;
  } catch (err) {
    console.warn(`[${section}] Cloud o'chirishda muammo:`, err);
    return false;
  }
}
