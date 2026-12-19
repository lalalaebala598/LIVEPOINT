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

// Публичный каталог найден по карточкам камер Geocam.
// Наличие карточки не означает, что владелец разрешает прямое встраивание потока.
// Поэтому до подтверждения прямого URL камеры открываются на странице первоисточника.
const geocam = "https://www.geocam.ru/in/krasnodar/";

export const cameras: Camera[] = [
  { id: "golovatogo-crossing", name: "Перекрёсток Красной и Головатого", address: "Улица Володи Головатого, 302", district: "Центр", category: "Улицы", lat: 45.0378, lng: 38.9706, status: "checking", embedUrl: "https://rtsp.ru/embed/KPbwo57M/", sourceUrl: "https://www.geocam.ru/online/krasnodar-webcam/", note: "Публичная карточка камеры; прямой поток не подтверждён для встраивания." },
  { id: "vostochnokruglikovskaya-30", name: "ЖК «Смоленский», двор", address: "Восточно-Кругликовская, 30", district: "Восточный", category: "Дворы", lat: 45.0477, lng: 39.0341, status: "checking", sourceUrl: "https://www.geocam.ru/online/vk-30/", note: "В каталоге источник отмечен работающим; прямой поток не подтверждён для встраивания." },
  { id: "ozon-arena", name: "Панорама «Ozon Арены»", address: "Район Восточно-Кругликовской улицы", district: "Восточный", category: "Город", lat: 45.0448, lng: 39.0328, status: "checking", sourceUrl: "https://www.geocam.ru/online/ozon/", note: "В каталоге источник отмечен работающим; прямой поток не подтверждён для встраивания." },
  { id: "kazachya-fountain", name: "Фонтан на Казачьей площади", address: "Казачья площадь, у здания ЗСК", district: "Центр", category: "Площади", lat: 45.0277, lng: 38.9707, status: "checking", streamUrl: "https://www.kubzsk.ru/cam/stream.webm", sourceUrl: "https://www.geocam.ru/online/kazachya-sq/", note: "Прямой WebM-поток с сайта Законодательного Собрания. Доступность проверяется при воспроизведении." },
  { id: "powernet-panorama", name: "Двор ЖК «Панорама»", address: "Восточно-Кругликовская, 28/1", district: "Восточный", category: "Дворы", lat: 45.0471, lng: 39.0327, status: "checking", sourceUrl: geocam, note: "Карточка найдена в каталоге; прямой поток не подтверждён для встраивания." },
  { id: "powernet-office", name: "Вид с офиса «Пауэрнет»", address: "Восточно-Кругликовская, 28/1", district: "Восточный", category: "Город", lat: 45.0473, lng: 39.0329, status: "checking", sourceUrl: geocam, note: "Карточка найдена в каталоге; прямой поток не подтверждён для встраивания." },
  { id: "smolensky-courtyard", name: "ЖК «Смоленский», второй ракурс", address: "Восточно-Кругликовская, 30", district: "Восточный", category: "Дворы", lat: 45.0479, lng: 39.0344, status: "checking", sourceUrl: geocam, note: "Карточка найдена в каталоге; прямой поток не подтверждён для встраивания." },
  { id: "dodo-stavropolskaya", name: "Кухня «Додо Пицца»", address: "Ставропольская, 218/1", district: "Дубинка", category: "Заведения", lat: 45.0174, lng: 39.0068, status: "checking", sourceUrl: geocam, note: "Публичная трансляция заведения; перед встраиванием нужно проверить условия источника." },
  { id: "mozaika-stepnaya", name: "ЖК «Мозаика» и «Приоритет»", address: "Улица Степная", district: "Прикубанский", category: "Дворы", lat: 45.0875, lng: 39.0035, status: "checking", sourceUrl: geocam, note: "Источник отмечался как нестабильный. Статус проверяется при открытии." },
  { id: "dfm-studio", name: "Студия радиостанции DFM", address: "Промышленная, 46", district: "Центр", category: "Заведения", lat: 45.0400, lng: 38.9942, status: "checking", embedUrl: "https://open.ivideon.com/embed/v3/?camera=262144&lang=ru&server=100-BY8XinJTYdSv5mddRCtvmy", sourceUrl: "https://www.geocam.ru/online/dfm106/", note: "Публичный встроенный плеер Ivideon. Воспроизведение зависит от доступности сервиса." },
  { id: "dodo-sbs", name: "Кухня «Додо Пицца» в ТРЦ СБС", address: "Уральская, 79/2", district: "Карасунский", category: "Заведения", lat: 45.034636, lng: 39.052487, status: "checking", sourceUrl: geocam, note: "Публичная карточка камеры в каталоге Geocam; прямой встраиваемый поток не подтверждён." },
];
