import { useCanEdit } from "../../shared/AccountPanel";
import type { Props } from "./main";

import { useState, useEffect } from "react";
import {
  Blend,
  ArrowLeftRight,
  Download,
  Plus,
  X,
  Sparkles,
} from "lucide-react";
import { ratio, suggest, normalizeHex, fromHash } from "./domain";
export default function App({ state, send }: Props) {
  const readOnly = !useCanEdit();
  const [pair, set] = useState(
    () => fromHash(location.hash) ?? { fg: "#ef603f", bg: "#fff0ce" },
  );
  const [text, change] = useState(
    "A small shift in contrast can change the way a whole page reads.",
  );
  const [field, update] = useState<{ key: "fg" | "bg"; raw: string }>();
  const invalid = field && !normalizeHex(field.raw);
  useEffect(() => {
    const handle = () => {
      const colors = fromHash(location.hash);
      if (colors) {
        set(colors);
        update(undefined);
      }
    };
    addEventListener("hashchange", handle);
    return () => removeEventListener("hashchange", handle);
  }, []);
  useEffect(() => {
    const hash = "#" + pair.fg.slice(1) + "-" + pair.bg.slice(1);
    if (hash !== location.hash) history.replaceState(null, "", hash);
  }, [pair]);

  const { fg, bg } = pair;
  const value = ratio(pair);
  const css = ":root {\n  --ink: " + fg + ";\n  --paper: " + bg + ";\n}\n";
  return (
    <main className="stack">
      <header className="spread">
        <div className="brand">
          <Blend />
          Inkpair
        </div>
        <a
          className="button"
          download="tokens.css"
          href={"data:text/css," + encodeURIComponent(css)}
        >
          <Download />
          Export CSS
        </a>
      </header>
      <section className="layout">
        <article style={{ background: bg, color: fg }}>
          <div className="spread">
            <b>TYPE STUDY &nbsp; / &nbsp; 01</b>
            <span>✳</span>
          </div>
          <h1>
            Color
            <br />
            in context.
          </h1>
          <p>{text || "Type your own sample in the checker."}</p>
          <div className="spread">
            <span>Regular · 18 px</span>
            <strong>Aa</strong>
          </div>
        </article>
        <div className="panel stack">
          <h2>Contrast checker</h2>
          <div className="controls">
            {(["fg", "bg"] as const).map((key, i) => (
              <div key={key}>
                <label>
                  {i ? "Background" : "Text"}
                  <input
                    type="color"
                    value={pair[key]}
                    onChange={(e) => {
                      update(undefined);
                      set({ ...pair, [key]: e.target.value });
                    }}
                  />
                </label>
                <input
                  className="hex"
                  aria-label={i ? "Background HEX" : "Text HEX"}
                  aria-invalid={field?.key === key && !!invalid}
                  value={field?.key === key ? field.raw : pair[key]}
                  maxLength={7}
                  onChange={(e) => {
                    const raw = e.target.value;
                    update({ key, raw });
                    const hex = normalizeHex(raw);
                    if (hex) set({ ...pair, [key]: hex });
                  }}
                  onBlur={() => {
                    if (!invalid) update(undefined);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") update(undefined);
                  }}
                />
              </div>
            ))}
            <button
              aria-label="Swap colors"
              onClick={() => {
                update(undefined);
                set({ fg: bg, bg: fg });
              }}
            >
              <ArrowLeftRight />
            </button>
          </div>
          <div className="spread">
            <strong>{(Math.floor(value * 100) / 100).toFixed(2)}:1</strong>
            <small>WCAG 2 · sRGB</small>
          </div>
          {(
            [
              ["AA normal text", 4.5],
              ["AA large text", 3],
              ["AAA normal text", 7],
            ] as const
          ).map(([label, n]) => (
            <div className="spread" key={label}>
              <span>
                {label} <small> · {n}:1</small>
              </span>
              <b className={"pill " + (value >= n ? "pass" : "")}>
                {value >= n ? "Pass" : "Fail"}
              </b>
            </div>
          ))}
          {invalid && (
            <p role="alert">
              Enter 3 or 6 hex digits. Preview uses the last valid value.
            </p>
          )}
          <details>
            <summary>Customize sample text</summary>
            <textarea
              maxLength={160}
              aria-label="Preview text"
              className="full"
              value={text}
              onChange={(e) => change(e.target.value)}
            />
          </details>
          <div className="row actions">
            {value < 4.5 && !invalid && (
              <button onClick={() => set({ ...pair, fg: suggest(pair) })}>
                <Sparkles />
                Fix contrast
              </button>
            )}
            <button
              className="primary"
              disabled={readOnly || !!invalid}
              onClick={() => send({ type: "save", pair })}
            >
              <Plus />
              Save pair
            </button>
          </div>
        </div>
      </section>
      <div className="spread">
        <h2>Saved pairs</h2>
        <small>Share the address bar link to open the current colors.</small>
        <small>{state.library.length} / 30</small>
      </div>
      <div className="library">
        {state.library.map((p) => (
          <div key={p.fg + p.bg}>
            <button
              onClick={() => {
                update(undefined);
                set(p);
              }}
              style={{ color: p.fg, background: p.bg }}
            >
              Aa <span>{ratio(p).toFixed(2)}:1</span>
            </button>
            <button
              disabled={readOnly}
              aria-label={"Remove " + p.fg}
              onClick={() => send({ type: "remove", pair: p })}
            >
              <X />
            </button>
          </div>
        ))}
      </div>
    </main>
  );
}
