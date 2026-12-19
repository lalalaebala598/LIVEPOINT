"use client";

import dynamic from "next/dynamic";
import { useMemo, useState, useEffect, useRef } from "react";
import { Activity, ArrowUpRight, Bookmark, ChevronRight, MapPin, Search, SlidersHorizontal, Video, Wifi, X, Plus, Trash2, CircleAlert, Radio, Play, ShieldCheck, Maximize2, Minimize2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { cameras as publicCameras, type Camera } from "@/data/cameras";

const MapView = dynamic(() => import("@/components/MapView"), { ssr: false, loading: () => <div className="map-loading">Загружаем карту Краснодара…</div> });

type UserCamera = Camera & { owner: "local"; createdAt: number };
type StreamState = "idle" | "loading" | "online" | "offline" | "unsupported" | "embed";

function useKrasnodarTime() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => { setNow(new Date()); const timer = window.setInterval(() => setNow(new Date()), 1000); return () => window.clearInterval(timer); }, []);
  if (!now) return { time: "--:--:--", date: "Загрузка даты" };
  return {
    time: new Intl.DateTimeFormat("ru-RU", { timeZone: "Europe/Moscow", hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(now),
    date: new Intl.DateTimeFormat("ru-RU", { timeZone: "Europe/Moscow", weekday: "long", day: "numeric", month: "long" }).format(now),
  };
}

function Status({ state }: { state: StreamState | Camera["status"] }) {
  const labels: Record<string, string> = { online: "В ЭФИРЕ", loading: "ПОДКЛЮЧЕНИЕ", offline: "НЕТ СИГНАЛА", unsupported: "НЕПОДДЕРЖИВАЕМЫЙ ФОРМАТ", idle: "НЕТ ПРЯМОГО ПОТОКА", checking: "ПУБЛИЧНАЯ КАМЕРА", embed: "ПЛЕЕР ОТКРЫТ · СИГНАЛ НЕ ПРОВЕРЕН" };
  return <span className={`status-badge status-${state}`}><i />{labels[state] ?? "СТАТУС НЕИЗВЕСТЕН"}</span>;
}

function CameraCard({ camera, active, onClick, favorite }: { camera: Camera; active: boolean; onClick: () => void; favorite: boolean }) {
  return <motion.button layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: .22 }} className={`camera-card ${active ? "active" : ""}`} onClick={onClick}>
    <div className="camera-thumb"><div className="thumb-grid" /><Video size={20} /><span className="thumb-label">{"PUBLIC CAMERA"}</span></div>
    <div className="camera-info"><div className="camera-title-row"><strong>{camera.name}</strong>{favorite ? <Bookmark size={13} fill="currentColor" /> : <ChevronRight size={16} />}</div>
      <span className="camera-address"><MapPin size={12} />{camera.address}</span>
      <div className="card-bottom"><Status state={camera.status} /><span className="category">{camera.category}</span></div>
    </div>
  </motion.button>;
}

function StreamPlayer({ camera, onState }: { camera: Camera; onState: (state: StreamState) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const [resolvedEmbed, setResolvedEmbed] = useState<string | null>(null);
  const [resolving, setResolving] = useState(Boolean(camera.sourceUrl && !camera.streamUrl));
  const [resolverMessage, setResolverMessage] = useState("");
  const [error, setError] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const update = () => setIsFullscreen(document.fullscreenElement === playerRef.current);
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);

  useEffect(() => {
    let cancelled = false;
    // A verified direct media URL takes precedence over a catalog iframe.
    // This prevents stale iframe pages (including upstream 502 error pages)
    // from masking a usable native HLS/WebM/MP4 stream.
    setResolvedEmbed(camera.streamUrl ? null : (camera.sourceUrl ? null : (camera.embedUrl ?? null)));
    setResolving(Boolean(camera.sourceUrl && !camera.streamUrl));
    setResolverMessage("");
    setError("");
    onState(camera.streamUrl || camera.sourceUrl || camera.embedUrl ? "loading" : "idle");
    if (!camera.sourceUrl || camera.streamUrl) {
      setResolving(false);
      return;
    }
    const controller = new AbortController();
    fetch(`/api/camera-embed?id=${encodeURIComponent(camera.id)}`, { signal: controller.signal })
      .then(async (response) => response.ok ? response.json() : null)
      .then((data) => {
        if (cancelled) return;
        // A successful resolver response is authoritative, including an explicit null.
        // Do not resurrect stale hard-coded iframe URLs after the server rejected them.
        const embed = data && typeof data === "object"
          ? (typeof data.embedUrl === "string" && data.embedUrl.startsWith("https://") ? data.embedUrl : null)
          : (camera.embedUrl ?? null);
        setResolvedEmbed(embed);
        if (!embed && data?.reason === "published-player-unavailable") {
          setResolverMessage("Сервер видеоплеера сейчас недоступен или возвращает ошибку (например, 502). LIVEPOINT не будет показывать сломанный плеер.");
        } else if (!embed) {
          setResolverMessage("Владелец не предоставил доступный публичный плеер для встраивания.");
        }
        setResolving(false);
        if (!embed && !camera.streamUrl) onState("idle");
      })
      .catch(() => { if (!cancelled) { const embed = camera.embedUrl ?? null; setResolvedEmbed(embed); setResolving(false); if (!embed && !camera.streamUrl) onState("idle"); } });
    return () => { cancelled = true; controller.abort(); };
  }, [camera.id, camera.sourceUrl, camera.embedUrl, camera.streamUrl, retry, onState]);

  const toggleFullscreen = async () => {
    const target = playerRef.current;
    if (!target) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await target.requestFullscreen();
    } catch {
      setError("Браузер не разрешил полноэкранный режим для этого плеера.");
    }
  };

  useEffect(() => {
    if (resolvedEmbed || resolving) return;
    const video = videoRef.current;
    const url = camera.streamUrl;
    if (!video || !url) return;
    let hls: import("hls.js").default | null = null;
    let cancelled = false;
    onState("loading");
    setError("");
    const start = async () => {
      if (/\.m3u8($|\?)/i.test(url)) {
        if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = url;
          video.load();
          return;
        }
        const Hls = (await import("hls.js")).default;
        if (cancelled) return;
        if (Hls.isSupported()) {
          hls = new Hls({ enableWorker: true, lowLatencyMode: true, backBufferLength: 30 });
          hls.loadSource(url);
          hls.attachMedia(video);
          hls.on(Hls.Events.ERROR, (_event, data) => {
            if (data.fatal) {
              onState("offline");
              setError("Источник не отдаёт поток этому плееру. Возможны ограничения доступа, CORS или отсутствие сигнала.");
            }
          });
        } else {
          onState("unsupported");
          setError("Этот браузер не поддерживает HLS.");
        }
      } else {
        video.src = url;
        video.load();
      }
    };
    void start().catch(() => {
      onState("offline");
      setError("Не удалось запустить видеопоток.");
    });
    const onPlaying = () => { onState("online"); setError(""); };
    const onWaiting = () => onState("loading");
    const onVideoError = () => {
      onState("offline");
      setError("Поток недоступен. Проверьте, что владелец камеры продолжает публичную трансляцию.");
    };
    video.addEventListener("playing", onPlaying);
    video.addEventListener("waiting", onWaiting);
    video.addEventListener("error", onVideoError);
    return () => {
      cancelled = true;
      hls?.destroy();
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("waiting", onWaiting);
      video.removeEventListener("error", onVideoError);
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, [camera.id, camera.streamUrl, resolvedEmbed, resolving, onState, retry]);

  if (resolving) return <div className="player-empty"><Video size={34} /><strong>Подключаем публичный плеер</strong><span>Проверяем опубликованный видеоплеер на странице источника.</span></div>;

  if (resolvedEmbed) return <div ref={playerRef} className="video-player embed-player">
    <iframe key={resolvedEmbed + retry} src={resolvedEmbed} title={camera.name} loading="eager"
      allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin" onLoad={() => onState("embed")} />
    <button className="player-fullscreen" onClick={toggleFullscreen} title={isFullscreen ? "Свернуть" : "На весь экран"} aria-label={isFullscreen ? "Свернуть" : "На весь экран"}>{isFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}</button>
    <button className="player-retry" onClick={() => setRetry((value) => value + 1)} title="Перезагрузить видеоплеер"><Activity size={14} /> Перезагрузить</button>
  </div>;

  if (!camera.streamUrl) return <div className="player-empty"><Video size={34} /><strong>{resolverMessage.includes("недоступен") ? "Видеоплеер источника недоступен" : "Нет доступного публичного потока"}</strong><span>{resolverMessage || "LIVEPOINT не получил разрешённый адрес видеоплеера. Мы не подменяем его случайной ссылкой и не обходим ограничения владельца."}</span><button className="player-retry" onClick={() => setRetry((value) => value + 1)}><Activity size={14} /> Перепроверить</button></div>;

  return <div ref={playerRef} className="video-player">
    <video ref={videoRef} controls autoPlay muted playsInline />
    <button className="player-fullscreen" onClick={toggleFullscreen} title={isFullscreen ? "Свернуть" : "На весь экран"} aria-label={isFullscreen ? "Свернуть" : "На весь экран"}>{isFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}</button>
    {error && <div className="player-error">{error}<button onClick={() => setRetry((value) => value + 1)}>Повторить</button></div>}
  </div>;
}

export default function Home() {
  const [userCameras, setUserCameras] = useState<UserCamera[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(publicCameras.find((camera) => camera.embedUrl || camera.streamUrl)?.id ?? publicCameras[0]?.id ?? null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Все");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [showFavorites, setShowFavorites] = useState(false);
  const [mobilePanel, setMobilePanel] = useState<"list" | "map">("list");
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState(""); const [address, setAddress] = useState("");
  const [streamUrl, setStreamUrl] = useState(""); const [lat, setLat] = useState("45.0355"); const [lng, setLng] = useState("38.9753");
  const [formError, setFormError] = useState("");
  const [mapTheme, setMapTheme] = useState<"dark" | "streets" | "satellite">("dark");
  const [streamState, setStreamState] = useState<StreamState>("idle");
  const [fullscreenMap, setFullscreenMap] = useState(false);
  const [cardPosition, setCardPosition] = useState({ x: 18, y: 18 });
  const mapCanvasRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ x: number; y: number; startX: number; startY: number } | null>(null);
  const { time, date } = useKrasnodarTime();

  useEffect(() => {
    try {
      const saved = localStorage.getItem("livepoint:user-cameras"); if (saved) setUserCameras(JSON.parse(saved));
      const fav = localStorage.getItem("livepoint:favorites"); if (fav) setFavorites(JSON.parse(fav));
    } catch { /* ignore invalid local browser storage */ }
  }, []);
  const allCameras = useMemo(() => [...publicCameras, ...userCameras], [userCameras]);
  const categories = ["Все", ...Array.from(new Set(allCameras.map((camera) => camera.category)))];
  const filtered = useMemo(() => allCameras.filter((camera) => {
    const matchesText = `${camera.name} ${camera.address} ${camera.district}`.toLowerCase().includes(query.toLowerCase());
    return matchesText && (category === "Все" || camera.category === category) && (!showFavorites || favorites.includes(camera.id));
  }), [allCameras, query, category, showFavorites, favorites]);
  const selected = allCameras.find((camera) => camera.id === selectedId) ?? null;
  useEffect(() => { if (selectedId && !filtered.some((camera) => camera.id === selectedId)) setDetailsOpen(false); }, [selectedId, filtered]);
  useEffect(() => {
    const move = (event: PointerEvent) => {
      if (!dragRef.current || !mapCanvasRef.current) return;
      const rect = mapCanvasRef.current.getBoundingClientRect();
      const card = mapCanvasRef.current.querySelector(".selected-card");
      const width = Math.min(card?.getBoundingClientRect().width ?? 360, rect.width - 16);
      const height = card?.getBoundingClientRect().height ?? 320;
      setCardPosition({
        x: Math.min(rect.width - width - 8, Math.max(8, dragRef.current.x + event.clientX - dragRef.current.startX)),
        y: Math.min(rect.height - height - 8, Math.max(8, dragRef.current.y + event.clientY - dragRef.current.startY)),
      });
    };
    const stop = () => { dragRef.current = null; };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", stop); };
  }, []);
  useEffect(() => { const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setFullscreenMap(false); }; window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey); }, []);
  const toggleFavorite = (id: string) => setFavorites((current) => { const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id]; localStorage.setItem("livepoint:favorites", JSON.stringify(next)); return next; });
  const addCamera = (event: React.FormEvent) => {
    event.preventDefault(); setFormError("");
    const cleanUrl = streamUrl.trim();
    if (!name.trim() || !address.trim() || !cleanUrl) { setFormError("Заполни название, адрес и ссылку на поток."); return; }
    if (!/^https?:\/\//i.test(cleanUrl)) { setFormError("Нужна HTTP/HTTPS-ссылка. RTSP напрямую в браузере не воспроизводится."); return; }
    const latitude = Number(lat), longitude = Number(lng);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) { setFormError("Проверь координаты: широта от −90 до 90, долгота от −180 до 180."); return; }
    const camera: UserCamera = { id: `custom-${Date.now()}`, name: name.trim(), address: address.trim(), district: "Мои камеры", category: "Мои камеры", lat: latitude, lng: longitude, status: "checking", streamUrl: cleanUrl, note: "Личная камера пользователя", owner: "local", createdAt: Date.now() };
    const next = [...userCameras, camera]; setUserCameras(next); localStorage.setItem("livepoint:user-cameras", JSON.stringify(next));
    setSelectedId(camera.id); setDetailsOpen(true); setAddOpen(false); setMobilePanel("list");
    setName(""); setAddress(""); setStreamUrl("");
  };
  const removeCamera = (id: string) => {
    const next = userCameras.filter((camera) => camera.id !== id); setUserCameras(next); localStorage.setItem("livepoint:user-cameras", JSON.stringify(next));
    if (selectedId === id) { setSelectedId(publicCameras[0]?.id ?? null); setDetailsOpen(false); }
  };

  return <main className="app-shell">
    <header className="topbar"><a className="brand" href="#" aria-label="LIVEPOINT главная"><span className="brand-mark"><span /></span><span>LIVE<span className="brand-light">POINT</span></span></a>
      <div className="topbar-center"><span className="location-dot" />КРАСНОДАР, РОССИЯ <span className="topbar-divider">/</span> ГОРОДСКАЯ СЕТЬ</div>
      <div className="topbar-right"><div className="time-block"><strong>{time}</strong><span>{date}</span></div><div className="live-pill"><span />СИСТЕМА АКТИВНА</div></div>
    </header>
    <section className="intro"><div><div className="eyebrow"><span />ГОРОД В ПРЯМОМ ЭФИРЕ</div><h1>Смотри на город.<br /><span>Будь в моменте.</span></h1><p>Открытые городские камеры Краснодара на одной карте.</p></div>
      <div className="intro-stats"><div><strong>{allCameras.length.toString().padStart(2, "0")}</strong><span>ТОЧЕК В КАТАЛОГЕ</span></div><div><strong>{userCameras.length.toString().padStart(2, "0")}</strong><span>МОИ КАМЕРЫ</span></div></div>
    </section>
    <section className="workspace">
      <aside className={`sidebar ${mobilePanel === "map" ? "mobile-hidden" : ""}`}>
        <div className="sidebar-heading"><div><span className="section-kicker">ИССЛЕДУЙ</span><h2>Камеры города</h2></div><div className="heading-actions"><button className={`icon-button ${showFavorites ? "selected" : ""}`} onClick={() => setShowFavorites(!showFavorites)} title="Избранное"><Bookmark size={17} /></button><button className="icon-button add-camera-button" onClick={() => setAddOpen(true)} title="Добавить свою камеру"><Plus size={18} /></button></div></div>
        <div className="search-box"><Search size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && filtered[0]) { setSelectedId(filtered[0].id); setDetailsOpen(true); } }} placeholder="Найти камеру, улицу или район…" />{query && <button className="search-clear" onClick={() => setQuery("")} aria-label="Очистить поиск"><X size={14} /></button>}<SlidersHorizontal size={16} /></div>
        <div className="filters">{categories.map((item) => <button key={item} className={category === item ? "filter active" : "filter"} onClick={() => setCategory(item)}>{item}</button>)}</div>
        <div className="list-meta"><span>{showFavorites ? "ИЗБРАННОЕ" : "ВСЕ ЛОКАЦИИ"}</span><span>{filtered.length} ТОЧЕК</span></div>
        <div className="camera-list"><AnimatePresence mode="popLayout">{filtered.map((camera) => <CameraCard key={camera.id} camera={camera} active={selectedId === camera.id} favorite={favorites.includes(camera.id)} onClick={() => { setSelectedId(camera.id); setDetailsOpen(true); setMobilePanel("list"); }} />)}</AnimatePresence>
          {filtered.length === 0 && <motion.div initial={{opacity:0}} animate={{opacity:1}} className="empty-state">{showFavorites ? "В избранном пока пусто. Нажми на закладку у камеры, чтобы сохранить её здесь." : "Ничего не найдено. Попробуй изменить запрос."}</motion.div>}</div>
        <button className="sidebar-foot add-camera-foot" onClick={() => setAddOpen(true)}><Plus size={14} /><span>Добавить свою камеру</span></button>
      </aside>
      <section className={`map-section ${mobilePanel === "list" ? "mobile-hidden" : ""} ${fullscreenMap ? "map-fullscreen" : ""}`}>
        <div className="map-topline"><div className="map-caption"><span className="map-pulse" />ИНТЕРАКТИВНАЯ КАРТА <span className="muted">/</span> КРАСНОДАР</div><div className="map-top-actions"><button className="map-action" onClick={() => { setSelectedId(null); setDetailsOpen(false); }}><X size={14} />Сбросить выбор</button><button className="map-action fullscreen-toggle" onClick={() => setFullscreenMap(!fullscreenMap)} title={fullscreenMap ? "Выйти из полноэкранного режима" : "Развернуть карту"}>{fullscreenMap ? <Minimize2 size={14} /> : <Maximize2 size={14} />}{fullscreenMap ? "Свернуть карту" : "На весь экран"}</button></div></div>
        <div className="map-canvas" ref={mapCanvasRef}><MapView cameras={filtered} selectedId={selectedId} theme={mapTheme} onSelect={(id) => { setSelectedId(id); setDetailsOpen(true); }} />
          <div className="map-overlay-top"><div className="map-coordinate"><span>45°02'08.0"N</span><span>38°58'31.8"E</span></div><div className="map-theme-switch" role="group" aria-label="Стиль карты">{([{id:"dark",label:"Тёмная"},{id:"streets",label:"Схема"},{id:"satellite",label:"Спутник"}] as const).map(item => <button key={item.id} className={mapTheme === item.id ? "active" : ""} onClick={() => setMapTheme(item.id)}>{item.label}</button>)}</div></div>
          <AnimatePresence>{selected && detailsOpen && <motion.div className="selected-card" style={{ left: cardPosition.x, top: cardPosition.y }} initial={{ opacity: 0, y: 12, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: .98 }} transition={{ duration: .24, ease: "easeOut" }}>
            <button className="selected-close" onClick={() => setDetailsOpen(false)}><X size={15} /></button>
            <div className="selected-preview"><StreamPlayer camera={selected} onState={setStreamState} /></div>
            <div className="selected-content"><div className="selected-status"><Status state={streamState} /></div><div className="selected-drag-handle" onPointerDown={(event) => { if ((event.target as HTMLElement).closest("button,a,input")) return; dragRef.current = { x: cardPosition.x, y: cardPosition.y, startX: event.clientX, startY: event.clientY }; }} title="Перетащить карточку"><h3>{selected.name}</h3><p><MapPin size={13} />{selected.address}</p></div>
              <div className="selected-actions"><button className={`primary-button ${favorites.includes(selected.id) ? "is-favorite" : ""}`} onClick={() => toggleFavorite(selected.id)}><Bookmark size={14} />{favorites.includes(selected.id) ? "В избранном" : "В избранное"}</button>
                {"owner" in selected && <button className="icon-button danger-button" onClick={() => removeCamera(selected.id)} title="Удалить камеру"><Trash2 size={15} /></button>}
              </div>
            </div></motion.div>}</AnimatePresence>
          <div className="map-legend"><span><i className="legend-green" />В эфире</span><span><i className="legend-gray" />Нет сигнала / проверка</span></div>
        </div><div className="map-footer"><span>КАРТА: © OPENSTREETMAP / ESRI</span><span>ВРЕМЯ КРАСНОДАРА <strong>{time}</strong></span></div>
      </section>
    </section>
    <nav className="mobile-nav"><button className={mobilePanel === "list" ? "active" : ""} onClick={() => setMobilePanel("list")}><Video size={17} />Камеры</button><button className={mobilePanel === "map" ? "active" : ""} onClick={() => setMobilePanel("map")}><MapPin size={17} />Карта</button></nav>
    <footer className="page-footer"><span>LIVEPOINT © 2026</span><span>СОЗДАНО ДЛЯ ТЕХ, КТО ХОЧЕТ ВИДЕТЬ БОЛЬШЕ <ArrowUpRight size={12} /></span><span>OPEN DATA ONLY</span></footer>

    <AnimatePresence>{addOpen && <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => { if (e.target === e.currentTarget) setAddOpen(false); }}>
      <motion.div className="add-modal" initial={{ opacity: 0, y: 18, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12 }} transition={{ duration: .2 }}>
        <div className="modal-heading"><div><span className="section-kicker">ЛИЧНАЯ СЕТЬ</span><h2>Добавить камеру</h2></div><button className="icon-button" onClick={() => setAddOpen(false)}><X size={17} /></button></div>
        <p className="modal-description">Подключи собственную камеру по прямой ссылке на видеопоток. Данные сохраняются только в этом браузере.</p>
        <form onSubmit={addCamera} className="camera-form">
          <label>Название камеры<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Например, Камера во дворе" /></label>
          <label>Адрес или описание места<input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Краснодар, мой двор" /></label>
          <label>Ссылка на поток (HLS .m3u8 или MP4)<input value={streamUrl} onChange={(e) => setStreamUrl(e.target.value)} placeholder="https://example.com/live/stream.m3u8" /></label>
          <div className="coordinate-fields"><label>Широта<input value={lat} onChange={(e) => setLat(e.target.value)} inputMode="decimal" /></label><label>Долгота<input value={lng} onChange={(e) => setLng(e.target.value)} inputMode="decimal" /></label></div>
          {formError && <div className="form-error"><CircleAlert size={14} />{formError}</div>}
          <div className="form-note"><ShieldCheck size={15} /><span>Добавляй только камеры, которыми владеешь или которыми имеешь право делиться. RTSP-ссылки требуют отдельного шлюза в HLS/WebRTC и напрямую не работают в браузере.</span></div>
          <button className="submit-camera" type="submit"><Plus size={16} />Добавить в LIVEPOINT</button>
        </form>
      </motion.div>
    </motion.div>}</AnimatePresence>
  </main>;
}
