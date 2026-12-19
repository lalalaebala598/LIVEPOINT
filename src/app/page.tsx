"use client";

import dynamic from "next/dynamic";
import { useMemo, useState, useEffect } from "react";
import { Activity, ArrowUpRight, Bookmark, ChevronRight, Clock3, MapPin, Search, SlidersHorizontal, Video, Wifi, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { cameras, type Camera } from "@/data/cameras";

const MapView = dynamic(() => import("@/components/MapView"), {
  ssr: false,
  loading: () => <div className="map-loading">Загружаем карту Краснодара…</div>,
});

function useKrasnodarTime() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  if (!now) return { time: "--:--:--", date: "Загрузка даты" };
  return {
    time: new Intl.DateTimeFormat("ru-RU", { timeZone: "Europe/Moscow", hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(now),
    date: new Intl.DateTimeFormat("ru-RU", { timeZone: "Europe/Moscow", weekday: "long", day: "numeric", month: "long" }).format(now),
  };
}

function CameraCard({ camera, active, onClick }: { camera: Camera; active: boolean; onClick: () => void }) {
  return (
    <button className={`camera-card ${active ? "active" : ""}`} onClick={onClick}>
      <div className="camera-thumb">
        <div className="thumb-grid" />
        <Video size={20} />
        <span className="thumb-label">LIVEPOINT</span>
      </div>
      <div className="camera-info">
        <div className="camera-title-row">
          <strong>{camera.name}</strong>
          <ChevronRight size={16} />
        </div>
        <span className="camera-address"><MapPin size={12} />{camera.address}</span>
        <div className="card-bottom">
          <span className="status-check"><span />Источник проверяется</span>
          <span className="category">{camera.category}</span>
        </div>
      </div>
    </button>
  );
}

export default function Home() {
  const [selectedId, setSelectedId] = useState<string | null>(cameras[0]?.id ?? null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Все");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [showFavorites, setShowFavorites] = useState(false);
  const [mobilePanel, setMobilePanel] = useState<"list" | "map">("list");
  const [detailsOpen, setDetailsOpen] = useState(false);
  const { time, date } = useKrasnodarTime();

  const categories = ["Все", ...Array.from(new Set(cameras.map((camera) => camera.category)))];
  const filtered = useMemo(() => cameras.filter((camera) => {
    const matchesText = `${camera.name} ${camera.address} ${camera.district}`.toLowerCase().includes(query.toLowerCase());
    const matchesCategory = category === "Все" || camera.category === category;
    const matchesFavorite = !showFavorites || favorites.includes(camera.id);
    return matchesText && matchesCategory && matchesFavorite;
  }), [query, category, showFavorites, favorites]);

  const selected = cameras.find((camera) => camera.id === selectedId) ?? null;
  const toggleFavorite = (id: string) => setFavorites((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="LIVEPOINT главная">
          <span className="brand-mark"><span /></span>
          <span>LIVE<span className="brand-light">POINT</span></span>
        </a>
        <div className="topbar-center"><span className="location-dot" />КРАСНОДАР, РОССИЯ <span className="topbar-divider">/</span> ГОРОДСКАЯ СЕТЬ</div>
        <div className="topbar-right">
          <div className="time-block"><strong>{time}</strong><span>{date}</span></div>
          <div className="live-pill"><span />СИСТЕМА АКТИВНА</div>
        </div>
      </header>

      <section className="intro">
        <div>
          <div className="eyebrow"><span />ГОРОД В ПРЯМОМ ЭФИРЕ</div>
          <h1>Смотри на город.<br /><span>Будь в моменте.</span></h1>
          <p>Открытые городские камеры Краснодара на одной карте.</p>
        </div>
        <div className="intro-stats">
          <div><strong>{cameras.length.toString().padStart(2, "0")}</strong><span>ТОЧЕК В КАТАЛОГЕ</span></div>
          <div><strong>01</strong><span>ГОРОД ПОДКЛЮЧЁН</span></div>
        </div>
      </section>

      <section className="workspace">
        <aside className={`sidebar ${mobilePanel === "map" ? "mobile-hidden" : ""}`}>
          <div className="sidebar-heading">
            <div><span className="section-kicker">ИССЛЕДУЙ</span><h2>Камеры города</h2></div>
            <button className={`icon-button ${showFavorites ? "selected" : ""}`} onClick={() => setShowFavorites(!showFavorites)} title="Избранное"><Bookmark size={17} /></button>
          </div>
          <div className="search-box"><Search size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Найти улицу или место…" /><SlidersHorizontal size={16} /></div>
          <div className="filters">
            {categories.map((item) => <button key={item} className={category === item ? "filter active" : "filter"} onClick={() => setCategory(item)}>{item}</button>)}
          </div>
          <div className="list-meta"><span>{showFavorites ? "ИЗБРАННОЕ" : "ВСЕ ЛОКАЦИИ"}</span><span>{filtered.length} ТОЧЕК</span></div>
          <div className="camera-list">
            {filtered.map((camera) => <CameraCard key={camera.id} camera={camera} active={selectedId === camera.id} onClick={() => { setSelectedId(camera.id); setDetailsOpen(true); setMobilePanel("list"); }} />)}
            {filtered.length === 0 && <div className="empty-state">Ничего не найдено. Попробуй изменить запрос.</div>}
          </div>
          <div className="sidebar-foot"><Activity size={14} /><span>Каталог пополняется. Новые камеры появятся здесь.</span></div>
        </aside>

        <section className={`map-section ${mobilePanel === "list" ? "mobile-hidden" : ""}`}>
          <div className="map-topline">
            <div className="map-caption"><span className="map-pulse" />ИНТЕРАКТИВНАЯ КАРТА <span className="muted">/</span> КРАСНОДАР</div>
            <button className="map-action" onClick={() => { setSelectedId(null); setDetailsOpen(false); }}><X size={14} />Сбросить выбор</button>
          </div>
          <div className="map-canvas">
            <MapView cameras={filtered} selectedId={selectedId} onSelect={(id) => { setSelectedId(id); setDetailsOpen(true); }} />
            <div className="map-overlay-top"><div className="map-coordinate"><span>45°02'08.0"N</span><span>38°58'31.8"E</span></div><div className="map-layer"><span className="layer-dot" /> DARK MAP</div></div>
            <AnimatePresence>
              {selected && detailsOpen && (
                <motion.div className="selected-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} transition={{ duration: .22 }}>
                  <button className="selected-close" onClick={() => setDetailsOpen(false)}><X size={15} /></button>
                  <div className="selected-preview"><Video size={24} /><span>ТРАНСЛЯЦИЯ НЕ ПОДКЛЮЧЕНА</span></div>
                  <div className="selected-content">
                    <div className="selected-status"><span />ПРОВЕРКА ИСТОЧНИКА</div>
                    <h3>{selected.name}</h3>
                    <p><MapPin size={13} />{selected.address}</p>
                    <div className="selected-actions">
                      <button className="primary-button" disabled><Wifi size={14} />Ожидает источник</button>
                      <button className={`icon-button ${favorites.includes(selected.id) ? "selected" : ""}`} onClick={() => toggleFavorite(selected.id)}><Bookmark size={16} /></button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div className="map-legend"><span><i className="legend-green" />Источник проверяется</span><span><i className="legend-gray" />Нет потока</span></div>
          </div>
          <div className="map-footer"><span>КАРТА: © OPENSTREETMAP · CARTO</span><span>ВРЕМЯ КРАСНОДАРА <strong>{time}</strong></span></div>
        </section>
      </section>

      <nav className="mobile-nav">
        <button className={mobilePanel === "list" ? "active" : ""} onClick={() => setMobilePanel("list")}><Video size={17} />Камеры</button>
        <button className={mobilePanel === "map" ? "active" : ""} onClick={() => setMobilePanel("map")}><MapPin size={17} />Карта</button>
      </nav>

      <footer className="page-footer"><span>LIVEPOINT © 2026</span><span>СОЗДАНО ДЛЯ ТЕХ, КТО ХОЧЕТ ВИДЕТЬ БОЛЬШЕ <ArrowUpRight size={12} /></span><span>OPEN DATA ONLY</span></footer>
    </main>
  );
}
