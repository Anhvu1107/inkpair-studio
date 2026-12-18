import { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  ArrowRight,
  Blend as Brand,
  ArrowLeftRight,
  Check,
  Asterisk,
} from "lucide-react";
import "@fontsource-variable/plus-jakarta-sans";
import "./landing.css";
import { initial, ratio, fromHash } from "./domain";

const params = new URLSearchParams(location.search);
const vi = params.has("lang")
  ? params.get("lang") === "vi"
  : document.referrer.split("?")[0].endsWith("/vi.html") ||
    navigator.language.startsWith("vi");
const t = (en: string, vn: string) => (vi ? vn : en);
document.documentElement.lang = t("en", "vi");
const source = "https://github.com/Anhvu1107/inkpair-studio";
const guide = source + "#run-locally";
const publicPage = import.meta.env.MODE === "overview";
const enter = publicPage
  ? guide
  : "./app.html" + (fromHash(location.hash) ? location.hash : "");
const flip = () => {
  const url = new URL(location.href);
  url.searchParams.set("lang", vi ? "en" : "vi");
  location.assign(url);
};
const product = "Inkpair";
const openText = t("Launch studio", "Mở bảng màu");
function Action() {
  return (
    <a className="action" data-open href={enter}>
      {publicPage ? t("Run locally", "Hướng dẫn chạy") : openText}
      <ArrowRight size={19} />
    </a>
  );
}
const mark = (
  <a href="#start" className="wordmark">
    <Brand size={28} strokeWidth={2.25} />
    {product}
  </a>
);
function Header() {
  return (
    <header id="start">
      <nav className="wrap" aria-label={t("Main", "Điều hướng")}>
        {mark}
        <div className="links">
          <a href="#features">{t("Studio tools", "Công cụ")}</a>
          <button
            className="lang"
            onClick={flip}
            aria-label={t("Tiếng Việt", "English")}
          >
            {t("VI", "EN")}
          </button>
          <a className="sign" href={publicPage ? source : enter}>
            {publicPage ? t("Source", "Mã nguồn") : t("Sign in", "Đăng nhập")}
            <ArrowUpRight size={16} />
          </a>
        </div>
      </nav>
    </header>
  );
}
function Foot() {
  return (
    <footer className="wrap">
      {mark}
      <span>
        {t("Interactive preview · Sample data", "Xem thử · Dữ liệu mẫu")}
      </span>
      <a href={source}>
        GitHub <ArrowUpRight size={15} />
      </a>
    </footer>
  );
}
const swatches = initial.library;
function Landing() {
  const [pair, set] = useState(fromHash(location.hash) ?? swatches[0]);
  const { fg, bg } = pair;
  const contrast = ratio(pair);
  return (
    <div className="canvas" style={{ color: fg, backgroundColor: bg }}>
      <Header />
      <main>
        <section className="poster wrap">
          <div className="specimen" aria-hidden="true">
            <span>Aa</span>
            <Asterisk strokeWidth={3} />
            <div>
              {fg} <ArrowRight size={22} /> {bg}
            </div>
          </div>
          <div className="intro">
            <h1>{t("Color you can read.", "Phối màu cho chữ dễ đọc.")}</h1>
            <p>
              {t(
                "Pair text with a background, check the contrast and save your favorite combinations as CSS variables.",
                "Phối màu chữ với màu nền, kiểm tra độ tương phản và lưu các cặp màu yêu thích thành biến CSS.",
              )}
            </p>
            <Action />
          </div>
        </section>
        <section className="picker wrap">
          <div>
            <h2>{t("Try a palette", "Thử bảng màu")}</h2>
            <div className="swatches">
              {swatches.map((p, i) => (
                <button
                  data-try={i === 1 ? "" : undefined}
                  aria-label={p.fg + " / " + p.bg}
                  key={p.fg}
                  aria-pressed={p.fg === fg && p.bg === bg}
                  onClick={() => set(p)}
                  style={{
                    background:
                      "linear-gradient(128deg," +
                      p.fg +
                      " 49%," +
                      p.bg +
                      " 50%)",
                  }}
                />
              ))}
              <button
                className="swap"
                onClick={() => set({ fg: bg, bg: fg })}
                aria-label={t("Swap text and background", "Đảo màu chữ và nền")}
              >
                <ArrowLeftRight size={21} />
              </button>
            </div>
          </div>
          <div>
            <h2>{t("Contrast ratio", "Độ tương phản")}</h2>
            <strong data-result aria-live="polite">
              {(Math.floor(contrast * 100) / 100).toFixed(2)}:1
            </strong>
          </div>
          <div>
            <h2>{t("Body text", "Chữ thường")}</h2>
            <b>
              {contrast >= 4.5 && <Check />}
              {contrast >= 7
                ? "AAA"
                : contrast >= 4.5
                  ? "AA"
                  : t("Below AA", "Chưa đạt AA")}
            </b>
          </div>
        </section>
        <section id="features">
          <div className="wrap">
            <article>
              <span>01</span>
              <h2>{t("Check your HEX", "Thử mã HEX")}</h2>
              <p>
                {t(
                  "Paste short or full HEX codes to test your own combination.",
                  "Dán mã HEX ba hoặc sáu chữ số để thử phối màu của bạn.",
                )}
              </p>
            </article>
            <article>
              <span>02</span>
              <h2>{t("Adjust the ink", "Chỉnh màu chữ")}</h2>
              <p>
                {t(
                  "Keep your background and get a text color suggestion that reaches 4.5:1.",
                  "Giữ nguyên nền và xem gợi ý màu chữ đạt tỷ lệ 4,5:1.",
                )}
              </p>
            </article>
            <article>
              <span>03</span>
              <h2>{t("Share a pair", "Chia sẻ cặp màu")}</h2>
              <p>
                {t(
                  "Copy a link to a single pairing or export saved colors as CSS.",
                  "Sao chép liên kết đến một cặp màu hoặc xuất các màu đã lưu thành CSS.",
                )}
              </p>
            </article>
          </div>
        </section>
      </main>
      <Foot />
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<Landing />);
