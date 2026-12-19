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
  embedUrl?: string;
  sourceUrl?: string;
  note: string;
};

// Каталог собран по публичным страницам Geocam. Прямые embed-адреса добавлены
// только там, где они явно опубликованы на странице камеры. Не подменять их
// догадками: часть камер доступна только на сайте владельца/каталога.
const geocam = "https://www.geocam.ru/in/krasnodar/";

export const cameras: Camera[] = [
  { id: "golovatogo-crossing", name: "Перекрёсток Красной и Головатого", address: "Улица Володи Головатого, 302", district: "Центр", category: "Улицы", lat: 45.0378, lng: 38.9706, status: "checking", embedUrl: "https://rtsp.ru/embed/KPbwo57M/", sourceUrl: "https://xn--80ajm4ad8a.xn--80asehdb/smotret-krasnodar-webcam", note: "Встроенный плеер RTSP.ME, на который ссылается публичная страница этой камеры." },
  { id: "vostochnokruglikovskaya-30", name: "ЖК «Смоленский», двор", address: "Восточно-Кругликовская, 30", district: "Восточный", category: "Дворы", lat: 45.0477, lng: 39.0341, status: "checking", sourceUrl: "https://www.geocam.ru/online/vk-30/", note: "В каталоге источник отмечен работающим; прямой поток не подтверждён для встраивания." },
  { id: "ozon-arena", name: "Панорама «Ozon Арены»", address: "Район Восточно-Кругликовской улицы", district: "Восточный", category: "Город", lat: 45.0448, lng: 39.0328, status: "checking", sourceUrl: "https://www.geocam.ru/online/ozon/", note: "В каталоге источник отмечен работающим; прямой поток не подтверждён для встраивания." },
  { id: "kazachya-fountain", name: "Фонтан на Казачьей площади", address: "Казачья площадь, у здания ЗСК", district: "Центр", category: "Площади", lat: 45.0277, lng: 38.9707, status: "checking", streamUrl: "https://www.kubzsk.ru/cam/stream.webm", sourceUrl: "https://www.geocam.ru/online/kazachya-sq/", note: "Прямой WebM-поток с сайта Законодательного Собрания; каталог сообщает о нестабильной работе." },
  { id: "powernet-panorama", name: "Двор ЖК «Панорама»", address: "Восточно-Кругликовская, 28/1", district: "Восточный", category: "Дворы", lat: 45.0471, lng: 39.0327, status: "checking", sourceUrl: "https://www.geocam.ru/online/v-kruglikovskaya/", note: "Публичная карточка Geocam. Владелец не публикует отдельный URL потока для независимого плеера." },
  { id: "powernet-office", name: "Вид с офиса «Пауэрнет»", address: "Восточно-Кругликовская, 28/1", district: "Восточный", category: "Город", lat: 45.0473, lng: 39.0329, status: "checking", sourceUrl: "https://www.geocam.ru/online/powernet/", note: "Публичная карточка Geocam. Владелец не публикует отдельный URL потока для независимого плеера." },
  { id: "smolensky-courtyard", name: "ЖК «Смоленский», второй ракурс", address: "Восточно-Кругликовская, 30", district: "Восточный", category: "Дворы", lat: 45.0479, lng: 39.0344, status: "checking", sourceUrl: "https://www.geocam.ru/online/smolenskiy/", note: "Публичная карточка Geocam. Владелец не публикует отдельный URL потока для независимого плеера." },
  { id: "dodo-stavropolskaya", name: "Кухня «Додо Пицца»", address: "Ставропольская, 218/1", district: "Дубинка", category: "Заведения", lat: 45.0174, lng: 39.0068, status: "checking", embedUrl: "https://open.ivideon.com/embed/v3/?camera=0&lang=ru&server=100-EMoh9d6iA0lqemv8GqeQQI", sourceUrl: "https://www.geocam.ru/online/stavropolskaya-st/", note: "Публичный embed Ivideon, опубликованный на странице камеры." },
  { id: "mozaika-stepnaya", name: "ЖК «Мозаика» и «Приоритет»", address: "Улица Степная", district: "Прикубанский", category: "Дворы", lat: 45.0875, lng: 39.0035, status: "checking", sourceUrl: "https://www.geocam.ru/online/rc-mozaika/", note: "Источник отмечался каталогом как нестабильный; прямой embed не опубликован." },
  { id: "dfm-studio", name: "Студия радиостанции DFM", address: "Промышленная, 46", district: "Центр", category: "Заведения", lat: 45.0400, lng: 38.9942, status: "checking", embedUrl: "https://open.ivideon.com/embed/v3/?camera=262144&lang=ru&server=100-BY8XinJTYdSv5mddRCtvmy", sourceUrl: "https://www.geocam.ru/online/dfm106/", note: "Публичный embed Ivideon, опубликованный на странице камеры." },
  { id: "dodo-sbs", name: "Кухня «Додо Пицца» в ТРЦ СБС", address: "Уральская, 79/2", district: "Карасунский", category: "Заведения", lat: 45.034636, lng: 39.052487, status: "checking", embedUrl: "https://open.ivideon.com/embed/v3/?camera=0&lang=ru&server=100-5JgcxBJVGLH0Q1tOGJybJe", sourceUrl: "https://www.geocam.ru/online/dodo-sbs/", note: "Публичный embed Ivideon, опубликованный на странице камеры." },
  { id: "dfm-quests", name: "DFM, второй ракурс студии", address: "Промышленная, 46", district: "Центр", category: "Заведения", lat: 45.0400, lng: 38.9942, status: "checking", embedUrl: "https://open.ivideon.com/embed/v3/?camera=196608&lang=ru&server=100-BY8XinJTYdSv5mddRCtvmy", sourceUrl: "https://www.geocam.ru/online/dfm-106/", note: "Публичный embed Ivideon, опубликованный на странице камеры." },
  { id: "dfm-oz-mall", name: "DFM в ТРЦ «Оз Молл»", address: "Улица Крылатая, 2", district: "Прикубанский", category: "Заведения", lat: 45.0550, lng: 39.0350, status: "checking", embedUrl: "https://open.ivideon.com/embed/v3/?camera=327680&lang=ru&server=100-BY8XinJTYdSv5mddRCtvmy", sourceUrl: "https://www.geocam.ru/online/dfm-oz-mall/", note: "Публичный embed Ivideon, опубликованный на странице камеры." },
  { id: "sormovskaya-shop", name: "Магазин «Штукатурные решения»", address: "Сормовская, 4", district: "Карасунский", category: "Заведения", lat: 45.0200, lng: 39.0800, status: "checking", embedUrl: "https://open.ivideon.com/embed/v3/?camera=0&lang=ru&server=100-JEalxNHQHyD0sgustDC1jH", sourceUrl: "https://www.geocam.ru/online/shtukatur-krasnodar/", note: "Публичный embed Ivideon; последнее состояние сервиса на момент проверки сообщало об отсутствии соединения с камерой." }
];
