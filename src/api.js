const BASE_URL = "https://openaccess-api.clevelandart.org/api/artworks/";

const FALLBACK_ARTWORKS = [
  {
    id: "local-1",
    title: "Геометрия пространства № 04",
    artist: "Студия Авангард",
    date: "2026",
    department: "Инсталляции",
    medium: "Световая экспозиция, акрил",
    description:
      "Интерактивный выставочный павильон, исследующий баланс чистого света и архитектурной формы.",
    image: createPoster("#1e1b4b", "#facc15", "#a855f7", "04"),
    monogram: "СА",
    source: "Кураторская подборка",
  },
  {
    id: "local-2",
    title: "Concept Booth — AI Space",
    artist: "AIGC Lab",
    date: "2026",
    department: "Архитектура и дизайн",
    medium: "Металл, неон, 3D-мэппинг",
    description:
      "Футуристический стенд цифровой экспозиции с круговой навигацией и модульными экранами.",
    image: createPoster("#0f172a", "#38bdf8", "#94a3b8", "AI"),
    monogram: "AL",
    source: "Кураторская подборка",
  },
  {
    id: "local-3",
    title: "Живая форма и свет",
    artist: "Бюро Октава",
    date: "2025",
    department: "Скульптура",
    medium: "Стекло, проекция",
    description:
      "Серия пространственных объектов с меняющейся цветовой температурой в течение дня.",
    image: createPoster("#3b0764", "#fb923c", "#2dd4bf", "ЛФ"),
    monogram: "БО",
    source: "Кураторская подборка",
  },
  {
    id: "local-4",
    title: "Тишина линии",
    artist: "Марина Соколова",
    date: "2025",
    department: "Живопись",
    medium: "Холст, смешанная техника",
    description:
      "Минималистичная работа о ритме современного города и паузах между движениями.",
    image: createPoster("#064e3b", "#34d399", "#fef08a", "ТЛ"),
    monogram: "МС",
    source: "Кураторская подборка",
  },
  {
    id: "local-5",
    title: "Эко-павильон «Рост»",
    artist: "Green Form",
    date: "2026",
    department: "Архитектура и дизайн",
    medium: "Дерево, живые растения, свет",
    description:
      "Выставочное пространство, соединяющее природную текстуру и технологичную подачу.",
    image: createPoster("#14532d", "#86efac", "#f5f5f4", "GF"),
    monogram: "GF",
    source: "Кураторская подборка",
  },
  {
    id: "local-6",
    title: "Спектр 420",
    artist: "Никита Орлов",
    date: "2026",
    department: "Живопись",
    medium: "Акрил, цифровая печать",
    description:
      "Исследование контраста открытого цвета и строгой модульной сетки.",
    image: createPoster("#1d4ed8", "#60a5fa", "#f43f5e", "420"),
    monogram: "НО",
    source: "Кураторская подборка",
  },
];

function createPoster(bg, accent1, accent2, label) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bg}" />
          <stop offset="100%" stop-color="#090d16" />
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#g)" />
      <circle cx="580" cy="180" r="170" fill="${accent1}" opacity="0.88" />
      <rect x="90" y="130" width="280" height="340" rx="28" fill="${accent2}" opacity="0.82" />
      <circle cx="280" cy="390" r="110" fill="${bg}" opacity="0.9" />
      <text x="680" y="530" text-anchor="end" font-family="sans-serif" font-weight="700" font-size="76" fill="#ffffff" opacity="0.35">${label}</text>
    </svg>
  `;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function getMonogram(name) {
  if (!name) return "МС";
  const words = name.trim().split(/\s+/);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

function mapCategory(department = "") {
  const text = department.toLowerCase();
  if (text.includes("paint") || text.includes("draw") || text.includes("print")) {
    return "Живопись";
  }
  if (text.includes("sculpt") || text.includes("ceramic") || text.includes("metal")) {
    return "Скульптура";
  }
  if (text.includes("design") || text.includes("decor") || text.includes("architect")) {
    return "Архитектура и дизайн";
  }
  return "Инсталляции";
}

function normalizeArtwork(item) {
  const artist =
    item.creators && item.creators.length > 0
      ? item.creators[0].description.replace(/\s*\([^)]*\)/g, "")
      : "Неизвестный автор";

  return {
    id: String(item.id),
    title: item.title || "Без названия",
    artist,
    date: item.creation_date || "XIX–XX в.",
    department: mapCategory(item.department || item.type),
    medium: item.technique || "Музейный экспонат",
    description:
      item.wall_description ||
      item.fun_fact ||
      "Экспонат из открытой коллекции Кливлендского музея искусств.",
    image: item.images?.web?.url,
    monogram: getMonogram(artist),
    source: "Cleveland Museum of Art",
  };
}

const CATEGORY_PARAMS = {
  "Живопись": { type: "Painting" },
  "Скульптура": { type: "Sculpture" },
  "Архитектура и дизайн": { type: "Decorative Arts" },
  "Инсталляции": { q: "contemporary" },
};

async function fetchMuseumList(extraParams = {}, forcedCategory = null) {
  const params = new URLSearchParams({
    has_image: "1",
    limit: "20",
    ...extraParams,
  });

  const response = await fetch(`${BASE_URL}?${params.toString()}`);
  if (!response.ok) throw new Error("API error");

  const json = await response.json();
  return (json.data || [])
    .filter((item) => item.images?.web?.url)
    .map(normalizeArtwork)
    .map((item) => ({
      ...item,
      department: forcedCategory || item.department,
    }));
}

export async function getArtworks(query = "", category = "Все") {
  try {
    if (category === "Все" && !query.trim()) {
      const results = await Promise.all([
        fetchMuseumList({ type: "Painting", limit: "5" }, "Живопись"),
        fetchMuseumList({ type: "Sculpture", limit: "5" }, "Скульптура"),
        fetchMuseumList({ type: "Decorative Arts", limit: "5" }, "Архитектура и дизайн"),
        fetchMuseumList({ q: "contemporary", limit: "5" }, "Инсталляции"),
      ]);

      const mixed = [];
      for (let i = 0; i < 5; i++) {
        for (const group of results) {
          if (group[i]) mixed.push(group[i]);
        }
      }

      if (mixed.length === 0) throw new Error("Empty result");
      return { items: mixed, isFallback: false };
    }

    const extraParams = {};
    const categoryFilter = CATEGORY_PARAMS[category];

    if (categoryFilter?.type) {
      extraParams.type = categoryFilter.type;
    }
    if (categoryFilter?.q && !query.trim()) {
      extraParams.q = categoryFilter.q;
    }
    if (query.trim()) {
      extraParams.q = query.trim();
    }

    const items = await fetchMuseumList(
      extraParams,
      category !== "Все" ? category : null
    );

    if (items.length === 0) {
      throw new Error("Empty result");
    }

    return { items, isFallback: false };
  } catch {
    const q = query.trim().toLowerCase();
    const filtered = FALLBACK_ARTWORKS.filter((item) => {
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.artist.toLowerCase().includes(q);
      const matchesCategory =
        category === "Все" || item.department === category;
      return matchesQuery && matchesCategory;
    });

    return { items: filtered, isFallback: true };
  }
}


export async function getArtwork(id) {
  const local = FALLBACK_ARTWORKS.find((item) => item.id === String(id));
  if (local) return local;

  try {
    const response = await fetch(`${BASE_URL}${id}`);
    if (!response.ok) throw new Error("Not found");

    const json = await response.json();
    return normalizeArtwork(json.data);
  } catch {
    return FALLBACK_ARTWORKS[0];
  }
}
