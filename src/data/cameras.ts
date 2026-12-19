export type CameraStatus = "online" | "checking";

export type Camera = {
  id: string;
  name: string;
  address: string;
  district: string;
  category: string;
  lat: number;
  lng: number;
  status: CameraStatus;
  streamUrl?: string;
  sourceUrl?: string;
  note: string;
};

// Координаты здесь являются точками-ориентирами для будущего каталога,
// а не подтверждением наличия работающей трансляции.
export const cameras: Camera[] = [
  {
    id: "theatre-square",
    name: "Театральная площадь",
    address: "Театральная площадь",
    district: "Центр",
    category: "Площади",
    lat: 45.0355,
    lng: 38.9753,
    status: "checking",
    note: "Источник трансляции ещё не подтверждён",
  },
  {
    id: "red-street",
    name: "Улица Красная",
    address: "Улица Красная, центр",
    district: "Центр",
    category: "Улицы",
    lat: 45.0393,
    lng: 38.9761,
    status: "checking",
    note: "Источник трансляции ещё не подтверждён",
  },
  {
    id: "galereya",
    name: "Район ТРЦ «Галерея»",
    address: "Улица Володи Головатого",
    district: "Центр",
    category: "Город",
    lat: 45.0378,
    lng: 38.9706,
    status: "checking",
    note: "Источник трансляции ещё не подтверждён",
  },
  {
    id: "stadium",
    name: "Парк «Краснодар»",
    address: "Улица Разведчика Леонова",
    district: "Восточный",
    category: "Парки",
    lat: 45.0448,
    lng: 39.0328,
    status: "checking",
    note: "Источник трансляции ещё не подтверждён",
  },
  {
    id: "ekaterininsky",
    name: "Екатерининский сквер",
    address: "Центральный микрорайон",
    district: "Центр",
    category: "Парки",
    lat: 45.0289,
    lng: 38.9701,
    status: "checking",
    note: "Источник трансляции ещё не подтверждён",
  },
];
