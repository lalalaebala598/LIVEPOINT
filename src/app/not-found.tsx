import Link from "next/link";

export default function NotFound() {
  return <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#090c0e", color: "#eef2ed" }}>
    <div style={{ textAlign: "center" }}><p style={{ color: "#b7f36b", letterSpacing: ".2em" }}>404</p><h1>Страница не найдена</h1><Link href="/" style={{ color: "#b7f36b" }}>Вернуться на главную</Link></div>
  </main>;
}
