export type PlantCategory = "Sayuran daun" | "Sayuran buah" | "Herbal";

export type DemoPlant = {
  slug: string;
  name: string;
  scientificName: string;
  description: string;
  image: string;
  category: PlantCategory;
  tempMin: number;
  tempMax: number;
  humidityMin: number;
  humidityMax: number;
  water: string;
  light: string;
  soil: string;
  harvest: string;
  aliases: string[];
  tips: string[];
};

export const plantCategories: PlantCategory[] = [
  "Sayuran daun",
  "Sayuran buah",
  "Herbal",
];

export const demoPlants: DemoPlant[] = [
  {
    slug: "kangkung",
    name: "Kangkung",
    scientificName: "Ipomoea aquatica",
    description:
      "Sayuran daun yang tumbuh cepat di lingkungan hangat dan tanah lembap. Kangkung banyak ditanam di pekarangan maupun media air, dan bisa dipanen berulang setelah pucuknya dipotong.",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/N_Ipoa_D1600.JPG/500px-N_Ipoa_D1600.JPG",
    category: "Sayuran daun",
    tempMin: 24,
    tempMax: 32,
    humidityMin: 60,
    humidityMax: 85,
    water: "Tinggi",
    light: "Matahari penuh",
    soil: "Tanah lembap atau media air",
    harvest: "25–30 hari",
    aliases: ["kangkung air", "swamp cabbage", "morning glory"],
    tips: [
      "Jaga media tetap basah, kangkung tidak cocok dengan tanah yang mengering.",
      "Panen dengan memotong pucuk agar tunas baru cepat tumbuh.",
      "Hindari genangan yang mengalir deras saat musim hujan.",
    ],
  },
  {
    slug: "cabai",
    name: "Cabai",
    scientificName: "Capsicum annuum",
    description:
      "Tanaman buah dari genus Capsicum yang menyukai area terbuka dan hangat. Cabai merah keriting dan rawit menjadi komoditas utama banyak petani karena permintaannya stabil sepanjang tahun.",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/50/Madame_Jeanette_and_other_chillies.jpg/500px-Madame_Jeanette_and_other_chillies.jpg",
    category: "Sayuran buah",
    tempMin: 21,
    tempMax: 30,
    humidityMin: 60,
    humidityMax: 80,
    water: "Sedang",
    light: "Matahari penuh",
    soil: "Gembur, drainase baik",
    harvest: "70–90 hari",
    aliases: ["cabe", "chili", "lombok", "rawit"],
    tips: [
      "Siram pagi hari dan hindari membasahi daun untuk menekan penyakit jamur.",
      "Pangkas tunas samping agar energi tanaman fokus ke buah.",
      "Gunakan mulsa untuk menjaga kelembapan tanah saat cuaca panas.",
    ],
  },
  {
    slug: "pakcoy",
    name: "Pakcoy",
    scientificName: "Brassica rapa subsp. chinensis",
    description:
      "Sayuran berdaun hijau dengan batang renyah yang menyukai tanah subur dan lembap. Pakcoy relatif cepat panen sehingga cocok untuk rotasi tanam di lahan sempit.",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/99/Bok_Choy_%2849553125456%29.jpg/500px-Bok_Choy_%2849553125456%29.jpg",
    category: "Sayuran daun",
    tempMin: 18,
    tempMax: 28,
    humidityMin: 60,
    humidityMax: 80,
    water: "Sedang",
    light: "Matahari parsial",
    soil: "Subur, kaya bahan organik",
    harvest: "30–45 hari",
    aliases: ["bok choy", "petsai", "sawi daging"],
    tips: [
      "Berikan naungan ringan saat siang terik agar daun tidak layu.",
      "Jaga kelembapan tanah, tetapi pastikan drainase tetap lancar.",
      "Pupuk nitrogen secukupnya untuk daun yang lebat.",
    ],
  },
  {
    slug: "tomat",
    name: "Tomat",
    scientificName: "Solanum lycopersicum",
    description:
      "Tanaman buah yang membutuhkan sinar matahari penuh dan penyangga saat tumbuh tinggi. Tomat cocok ditanam di dataran menengah dengan pengairan yang teratur.",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/89/Tomato_je.jpg/500px-Tomato_je.jpg",
    category: "Sayuran buah",
    tempMin: 20,
    tempMax: 29,
    humidityMin: 60,
    humidityMax: 75,
    water: "Sedang",
    light: "Matahari penuh",
    soil: "Gembur, pH 6–7",
    harvest: "60–80 hari",
    aliases: ["tomato", "tomat merah"],
    tips: [
      "Pasang ajir atau lanjaran sejak tanaman masih muda.",
      "Pangkas daun bawah untuk sirkulasi udara dan mengurangi busuk buah.",
      "Hindari penyiraman berlebihan saat buah mulai matang.",
    ],
  },
  {
    slug: "selada",
    name: "Selada",
    scientificName: "Lactuca sativa",
    description:
      "Sayuran daun renyah yang populer untuk salad dan lalapan. Selada menyukai udara sejuk dan cahaya sedang, sehingga cocok ditanam di dataran tinggi atau dengan naungan paranet.",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/da/Iceberg_lettuce_in_SB.jpg/500px-Iceberg_lettuce_in_SB.jpg",
    category: "Sayuran daun",
    tempMin: 15,
    tempMax: 25,
    humidityMin: 60,
    humidityMax: 80,
    water: "Sedang",
    light: "Matahari parsial",
    soil: "Ringan, kaya humus",
    harvest: "40–60 hari",
    aliases: ["lettuce", "selada keriting", "selada daun"],
    tips: [
      "Tanam di tempat dengan naungan saat suhu siang terlalu tinggi.",
      "Jaga kelembapan stabil agar daun tidak pahit dan cepat berbunga.",
      "Panen daun luar lebih dulu untuk hasil berkelanjutan.",
    ],
  },
  {
    slug: "kemangi",
    name: "Kemangi",
    scientificName: "Ocimum basilicum",
    description:
      "Tanaman herbal beraroma khas yang mudah tumbuh di pekarangan. Kemangi sering dipakai sebagai lalapan dan bahan masakan, serta toleran terhadap tanah yang agak kering.",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/97/Ocimum_basilicum_8zz.jpg/500px-Ocimum_basilicum_8zz.jpg",
    category: "Herbal",
    tempMin: 24,
    tempMax: 32,
    humidityMin: 60,
    humidityMax: 80,
    water: "Rendah–sedang",
    light: "Matahari penuh",
    soil: "Gembur, drainase baik",
    harvest: "50–70 hari",
    aliases: ["basil", "daun kemangi", "selasih"],
    tips: [
      "Pangkas bunga agar daun tetap tumbuh lebat dan aroma kuat.",
      "Siram saat permukaan tanah mulai kering.",
      "Panen pucuk secara rutin untuk merangsang percabangan.",
    ],
  },
];

const normalize = (value: string) => value.trim().toLowerCase();

export function findPlant(slug: string) {
  return demoPlants.find((plant) => plant.slug === slug);
}

export function searchPlants(query: string) {
  const keyword = normalize(query);
  if (!keyword) return demoPlants;

  return demoPlants.filter((plant) => {
    const haystack = [
      plant.name,
      plant.scientificName,
      plant.category,
      ...plant.aliases,
    ]
      .map(normalize)
      .join(" ");

    return haystack.includes(keyword);
  });
}
