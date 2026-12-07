import fs from "fs/promises";
import axios from "axios";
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
  ["외국인 지원 가능", "Chet elliklar mumkin"],
  ["외국인 가능", "Chet elliklar mumkin"],
  ["외국 가능", "Chet elliklar mumkin"],
  ["기숙사 제공", "Yotoqxona mavjud"],
  ["식사 제공", "Ovqat mavjud"],
  ["초보 가능", "Tajribasiz ham mumkin"],
  ["경력무관", "Tajriba talab qilinmaydi"],
  ["주간", "Kunduzgi"],
  ["야간", "Tungi"],
  ["교대", "Smenali"],
  ["일당", "Kunlik haq"],
  ["시급", "Soatbay haq"],
  ["월급", "Oylik maosh"]
];

function translateText(text) {
  let result = text.trim();
  for (const [kr, uz] of DICTIONARY) {
    result = result.replaceAll(kr, uz);
  }
  return result;
}

async function readExistingJobs() {
  try {
    const raw = await fs.readFile("jobs.json", "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function fetchHtml(url) {
  const response = await axios.get(url, {
    timeout: 15000,
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
      "Accept-Language": "ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7"
    }
  });
  return typeof response.data === "string" ? response.data : "";
}

function parseJobsFromHtml(html, baseUrl) {
  const $ = cheerio.load(html);
  const found = [];
  const seen = new Set();

  $("a, li, tr, article, div").each((_, el) => {
    const rawText = $(el).text().replace(/\s+/g, " ").trim();
    if (!rawText || rawText.length < 6 || rawText.length > 400) return;

    const matchedKeyword = FOREIGNER_KEYWORDS.find((kw) => rawText.includes(kw));
    if (!matchedKeyword) return;

    const href =
      $(el).is("a") ? $(el).attr("href") : $(el).find("a").first().attr("href");

    let link = baseUrl;
    if (href) {
      try {
        link = new URL(href, baseUrl).toString();
      } catch {
        link = baseUrl;
      }
    }

    const key = `${rawText}|${link}`;
    if (seen.has(key)) return;
    seen.add(key);

    found.push({
      title_kr: rawText,
      title_uz: translateText(rawText),
      keyword: matchedKeyword,
      link,
      source: baseUrl
    });
  });

  return found.slice(0, 100);
}

async function run() {
  const previousJobs = await readExistingJobs();
  const collected = [];

  for (const url of TARGET_URLS) {
    try {
      const html = await fetchHtml(url);
      if (!html) continue;
      const items = parseJobsFromHtml(html, url);
      collected.push(...items);
    } catch (err) {
      console.warn(`Fetch failed for ${url}: ${err.message}`);
    }
  }

  const finalJobs = collected.length > 0 ? collected : previousJobs;
  await fs.writeFile("jobs.json", JSON.stringify(finalJobs, null, 2) + "\n", "utf8");
  console.log(`Saved ${finalJobs.length} jobs to jobs.json`);
}

run();
