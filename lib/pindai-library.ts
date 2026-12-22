export type PindaiLibraryPhoto = {
  id: string;
  label: string;
  src: string;
  alt: string;
};

export const PINDAI_LIBRARY_DRAG_TYPE = "application/x-akutani-pindai-photo";

export const PINDAI_LIBRARY_PHOTOS: PindaiLibraryPhoto[] = [
  {
    id: "ulat",
    label: "Ulat",
    src: "/pindai-lab/hama-ulat.jpg",
    alt: "Contoh foto daun berlubang dengan ulat",
  },
  {
    id: "cocopet",
    label: "Cocopet",
    src: "/pindai-lab/hama-cocopet.jpg",
    alt: "Contoh foto cocopet hinggap di daun",
  },
  {
    id: "semut",
    label: "Semut",
    src: "/pindai-lab/hama-semut.jpg",
    alt: "Contoh foto semut berkerumun di daun",
  },
  {
    id: "kumbang",
    label: "Kumbang",
    src: "/pindai-lab/hama-beetles.jpg",
    alt: "Contoh foto kumbang pada daun berlubang",
  },
  {
    id: "tidak-ada-hama",
    label: "Tidak ada hama",
    src: "/pindai-lab/tidak-ada-hama.jpg",
    alt: "Contoh foto daun hijau tanpa hama",
  },
];

export function findPindaiLibraryPhoto(src: string) {
  return PINDAI_LIBRARY_PHOTOS.find((photo) => photo.src === src) ?? null;
}
