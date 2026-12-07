import fs from "fs/promises";
import * as cheerio from "cheerio";

const TARGET_URLS = [
  "https://m.khire.co.kr/",
  "https://www.khire.co.kr/"
];

const FOREIGNER_KEYWORDS = [
  "외국인 가능",
  "외국 가능",
  "외국인 지원 가능"
];

const DICTIONARY = [
  ["외국인 지원 가능", "Chet elliklar murojaat qilishi mumkin"],
  ["외국인 가능", "Chet elliklar mumkin"],
  ["외국 가능", "Chet elliklar mumkin"],
  ["숙식제공", "Yotoqxona va ovqat"],
  ["기숙사", "Yotoqxona"],
  ["상여금", "Mukofot puli"],
  ["장기근무", "Uzoq muddatli"],
  ["단기근무", "Qisqa muddatli"],
  ["초보가능", "Tajribasiz ham mumkin"],
  ["경력무관", "Tajriba talab etilmaydi"],
  ["경력자", "Tajribali"],
  ["정직원", "Doimiy xodim"],
  ["아르바이트", "Part-time / qo‘shimcha ish"],
  ["조리원", "Oshxona ishchisi"],
  ["조리부", "Oshpazlik bo‘limi"],
  ["홀서빙", "Zal xizmatchisi"],
  ["포장", "Qadoqlash"],
  ["물류", "Logistika"],
  ["건설", "Qurilish"],
  ["조선", "Kemasozlik"],
  ["시급", "Soatbay"],
  ["일급", "Kunlik"],
  ["월급", "Oylik"],
  ["협의가능", "Kelishiladi"],
  ["상시모집", "Doimiy qabul"],
  ["서울", "Seul"],
  ["경기", "Gyeonggi"],
  ["인천", "Incheon"],
  ["부산", "Busan"],
  ["대구", "Daegu"],
  ["경북", "Gyeongbuk"],
  ["경남", "Gyeongnam"],
  ["울산", "Ulsan"],
  ["포항", "Pohang"],
  ["경산", "Gyeongsan"],
  ["수원", "Suwon"],
  ["월,화,수,목,금,토", "Dush–Shanba"],
  ["월,화,수,목,금", "Dush–Juma"],
  ["월,수,목,금,토,일", "Dush, Chor–Yak"],
  ["수,목,금,토,일", "Chor–Yak"]
];

function hasForeignerKeyword(text) {
  return FOREIGNER_KEYWORDS.some((kw) => text.includes(kw));
}

function translateToUzbek(text) {
  let result = text;
  for (const [ko, uz] of DICTIONARY) {
    result = result.split(ko).join(uz);
  }
  return result.replace(/\s+/g, " ").trim();
}

function guessCategory(text) {
  const lower = text.toLowerCase();
  if (lower.includes("조선") || lower.includes("선박") || lower.includes("용접") || text.includes("Kemasozlik")) {
    return "Kemasozlik";
  }
  if (
    lower.includes("건설") ||
    lower.includes("비계") ||
    lower.includes("현장") ||
    lower.includes("철거") ||
    text.includes("Qurilish")
  ) {
    return "Qurilish";
  }
  return "Zavod";
}

async function fetchHtml(url) {
  const res = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
      "Accept-Language": "ko-KR,ko;q=0.9,en-US;q=0.8"
    }
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} (${url})`);
  }
  return await res.text();
}

async function run() {
  const collected = [];

  for (const url of TARGET_URLS) {
    try {
      const html = await fetchHtml(url);
      const $ = cheerio.load(html);

      $("a, li, div, tr").each((_, el) => {
        const rawText = $(el).text().replace(/\s+/g, " ").trim();
        if (!rawText || rawText.length < 15 || rawText.length > 900) return;
        if (!hasForeignerKeyword(rawText)) return;

        const childLinks = $(el).find("a").length;
        if (childLinks > 3) return;

        const href = $(el).attr("href") || $(el).find("a").first().attr("href") || "";
        const sourceUrl = href
          ? href.startsWith("http")
            ? href
            : new URL(href, url).toString()
          : url;

        const phoneMatch = rawText.match(/01[016789]-?\d{3,4}-?\d{4}/);
        const payMatch = rawText.match(/(시급|일급|월급)\s*[\d,]+원?/);

        const lines = $(el)
          .text()
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);

        const rawTitle = lines[0] || rawText.slice(0, 75);
        const titleUz = translateToUzbek(rawTitle).slice(0, 110);
        const descUz = translateToUzbek(rawText).slice(0, 220);

        collected.push({
          title: titleUz,
          category: guessCategory(rawText),
          pay: payMatch ? translateToUzbek(payMatch[0]) : "Kelishiladi",
          location: "Koreya (Barcha hudud)",
          visa: "외국인 가능 / 지원 가능",
          desc: descUz,
          bossName: "E'lon mas'uli",
          phone: phoneMatch ? phoneMatch[0] : "E'lon sahifasida",
          sourceUrl
        });
      });
    } catch (err) {
      console.error(`Xato (${url}):`, err.message);
    }
  }

  const uniqueMap = new Map();
  for (const item of collected) {
    const key = `${item.title}__${item.phone}`;
    if (!uniqueMap.has(key)) {
      uniqueMap.set(key, item);
    }
  }

  const finalJobs = Array.from(uniqueMap.values())
    .slice(0, 40)
    .map((item, idx) => ({
      id: idx + 1,
      ...item
    }));

  await fs.writeFile("jobs.json", JSON.stringify(finalJobs, null, 2), "utf8");
  console.log(`Tayyor: ${finalJobs.length} ta e'lon jobs.json ga yozildi.`);
}

run();

