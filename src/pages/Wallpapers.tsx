import React, { useEffect, useMemo, useState } from "react";
import { NavLink, useParams } from "react-router-dom";
import { LOCATIONS, ASPECT_RATIOS } from "./Gallery";
import usePageSEO from "../utils/usePageSEO";
import "../styles/Wallpapers.scss";
import { PhoneCarousel, PhoneWallpaperGrid } from "./PhoneWallpapers";

/**
 * Three ways to take a photograph home, each on its own URL:
 *
 *   /wallpapers           — the photos as phone wallpapers, one held up in a
 *                           phone, its neighbours blurred out to either side.
 *   /wallpapers/prints    — the same photos as prints to order.
 *   /wallpapers/postcard  — a photo turned into a postcard you can write on
 *                           and download.
 *
 * The photos and their places come from Gallery.tsx, so a photo added there
 * turns up here too.
 */

const EMAIL = "karan26796@gmail.com";

const photoUrl = (n: number) => `/gallery/${n}.webp`;

/** Every photo on disk, in gallery order. Image 11 doesn't exist. */
const ALL_PHOTOS = Object.keys(LOCATIONS)
  .map(Number)
  .sort((a, b) => a - b);

/** The short name of a place: "Tabo, Himachal" → "Tabo". */
const shortPlace = (n: number) => (LOCATIONS[n] ?? "").split(",")[0].trim();

/* -------------------------------------------------------------------------- */
/* Shell                                                                      */
/* -------------------------------------------------------------------------- */

type Mode = "phone" | "all" | "prints" | "postcard";

const MODES: { id: Mode; label: string; to: string }[] = [
  { id: "phone", label: "Wallpapers", to: "/wallpapers" },
  { id: "prints", label: "Prints", to: "/wallpapers/prints" },
  { id: "postcard", label: "Postcards", to: "/wallpapers/postcard" },
];

const Wallpapers: React.FC = () => {
  const { mode: modeParam } = useParams<{ mode?: string }>();
  const mode: Mode =
    modeParam === "prints"
      ? "prints"
      : modeParam === "postcard"
      ? "postcard"
      : modeParam === "all"
      ? "all"
      : "phone";

  usePageSEO({
    title:
      mode === "prints"
        ? "Prints | Karan Kapoor"
        : mode === "postcard"
        ? "Postcards | Karan Kapoor"
        : "Wallpapers | Karan Kapoor",
    description:
      "Photographs from Spiti, Ladakh, Kashmir and beyond — as phone wallpapers, prints and postcards.",
    canonicalUrl: `https://kadankapoor.com${mode === "all" ? "/wallpapers/all" : MODES.find((m) => m.id === mode)!.to}`,
  });

  return (
    <div className={`wp-page wp-page--${mode}`}>
      {/* Prints and postcards are parked for now: their pages still work at
          their own addresses, but the wallpapers page doesn't point at them. */}
      {(mode === "prints" || mode === "postcard") && (
      <nav className="wp-tabs" aria-label="Ways to take a photo home">
        {MODES.map((m) => (
          <NavLink
            key={m.id}
            to={m.to}
            end
            className={({ isActive }) => `wp-tab${isActive ? " is-active" : ""}`}
          >
            {m.label}
          </NavLink>
        ))}
      </nav>
      )}

      {mode === "phone" && <PhoneCarousel />}
      {mode === "all" && <PhoneWallpaperGrid />}
      {mode === "prints" && <PrintShop />}
      {mode === "postcard" && <PostcardMaker />}
    </div>
  );
};

export default Wallpapers;

/* -------------------------------------------------------------------------- */
/* 2. Prints                                                                  */
/* -------------------------------------------------------------------------- */

// Placeholder pricing — adjust to whatever the print lab actually charges.
const SIZES = [
  { id: "a4", label: "A4", dims: "21 × 30 cm", price: 1200 },
  { id: "a3", label: "A3", dims: "30 × 42 cm", price: 2200 },
  { id: "a2", label: "A2", dims: "42 × 59 cm", price: 3800 },
] as const;

const PAPERS = [
  { id: "matte", label: "Matte fine art", extra: 0 },
  { id: "lustre", label: "Lustre", extra: 0 },
  { id: "framed", label: "Framed, matte", extra: 2500 },
] as const;

type SizeId = (typeof SIZES)[number]["id"];
type PaperId = (typeof PAPERS)[number]["id"];

interface CartItem {
  key: string;
  photo: number;
  size: SizeId;
  paper: PaperId;
  qty: number;
}

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const priceOf = (size: SizeId, paper: PaperId) =>
  SIZES.find((s) => s.id === size)!.price + PAPERS.find((p) => p.id === paper)!.extra;

const PrintShop: React.FC = () => {
  const [selected, setSelected] = useState<number | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [trayOpen, setTrayOpen] = useState(false);

  const add = (photo: number, size: SizeId, paper: PaperId) => {
    setCart((c) => {
      const key = `${photo}-${size}-${paper}`;
      const hit = c.find((i) => i.key === key);
      if (hit) return c.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i));
      return [...c, { key, photo, size, paper, qty: 1 }];
    });
    setSelected(null);
    setTrayOpen(true);
  };

  const count = cart.reduce((s, i) => s + i.qty, 0);

  return (
    <section className="wp-prints">
      <header className="wp-heading wp-heading--light">
        <h1>Prints</h1>
        <p>
          Every photograph is printed to order on archival paper and signed. Pick a photo, choose
          a size, and send me the list — I'll confirm the price and shipping by email.
        </p>
      </header>

      <ul className="wp-print-grid">
        {ALL_PHOTOS.map((n) => (
          <li key={n}>
            <button type="button" className="wp-print-card" onClick={() => setSelected(n)}>
              <span className="wp-print-card__mat">
                <img src={photoUrl(n)} alt={LOCATIONS[n]} loading="lazy" />
              </span>
              <span className="wp-print-card__caption">
                <span>{LOCATIONS[n]}</span>
                <span className="wp-print-card__from">from {inr(SIZES[0].price)}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      {selected !== null && (
        <PrintDialog photo={selected} onClose={() => setSelected(null)} onAdd={add} />
      )}

      {count > 0 && (
        <button type="button" className="wp-tray-toggle" onClick={() => setTrayOpen((o) => !o)}>
          Your prints <span className="wp-badge">{count}</span>
        </button>
      )}
      {trayOpen && count > 0 && (
        <PrintTray cart={cart} setCart={setCart} onClose={() => setTrayOpen(false)} />
      )}
    </section>
  );
};

const PrintDialog: React.FC<{
  photo: number;
  onClose: () => void;
  onAdd: (photo: number, size: SizeId, paper: PaperId) => void;
}> = ({ photo, onClose, onAdd }) => {
  const [size, setSize] = useState<SizeId>("a3");
  const [paper, setPaper] = useState<PaperId>("matte");
  const ratio = ASPECT_RATIOS[photo] ?? 1.5;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // How big the print hangs on the preview wall, relative to the A2.
  const scale = size === "a4" ? 0.5 : size === "a3" ? 0.7 : 1;

  return (
    <div className="wp-dialog-backdrop" onClick={onClose}>
      <div
        className="wp-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={`Order a print of ${LOCATIONS[photo]}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="wp-wall">
          <div
            className={`wp-wall__print${paper === "framed" ? " is-framed" : ""}`}
            style={{
              width: `${(ratio >= 1 ? 70 : 70 * ratio) * scale}%`,
              aspectRatio: String(ratio),
            }}
          >
            <img src={photoUrl(photo)} alt="" />
          </div>
          <div className="wp-wall__sofa" aria-hidden="true" />
        </div>

        <div className="wp-dialog__body">
          <button type="button" className="wp-close" onClick={onClose} aria-label="Close">
            ×
          </button>
          <h2>{LOCATIONS[photo]}</h2>

          <fieldset>
            <legend>Size</legend>
            <div className="wp-options">
              {SIZES.map((s) => (
                <label key={s.id} className={`wp-option${size === s.id ? " is-on" : ""}`}>
                  <input type="radio" name="size" checked={size === s.id} onChange={() => setSize(s.id)} />
                  <strong>{s.label}</strong>
                  <span>{s.dims}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>Finish</legend>
            <div className="wp-options">
              {PAPERS.map((p) => (
                <label key={p.id} className={`wp-option${paper === p.id ? " is-on" : ""}`}>
                  <input type="radio" name="paper" checked={paper === p.id} onChange={() => setPaper(p.id)} />
                  <strong>{p.label}</strong>
                  <span>{p.extra ? `+ ${inr(p.extra)}` : "included"}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="wp-dialog__foot">
            <span className="wp-price">{inr(priceOf(size, paper))}</span>
            <button type="button" className="wp-cta wp-cta--dark" onClick={() => onAdd(photo, size, paper)}>
              Add to list
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const PrintTray: React.FC<{
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  onClose: () => void;
}> = ({ cart, setCart, onClose }) => {
  const [copied, setCopied] = useState(false);
  const total = cart.reduce((s, i) => s + priceOf(i.size, i.paper) * i.qty, 0);

  const orderText = useMemo(() => {
    const lines = cart.map((i) => {
      const s = SIZES.find((x) => x.id === i.size)!;
      const p = PAPERS.find((x) => x.id === i.paper)!;
      return `• ${i.qty} × ${LOCATIONS[i.photo]} (#${i.photo}) — ${s.label}, ${p.label} — ${inr(priceOf(i.size, i.paper) * i.qty)}`;
    });
    return `Hi Karan,\n\nI'd like to order these prints:\n\n${lines.join("\n")}\n\nEstimated total: ${inr(total)}\n\nShip to:\n`;
  }, [cart, total]);

  const setQty = (key: string, qty: number) =>
    setCart((c) => (qty <= 0 ? c.filter((i) => i.key !== key) : c.map((i) => (i.key === key ? { ...i, qty } : i))));

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(orderText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      /* clipboard unavailable — the mail link below still works */
    }
  };

  return (
    <aside className="wp-tray" aria-label="Your print list">
      <div className="wp-tray__head">
        <h2>Your prints</h2>
        <button type="button" className="wp-close" onClick={onClose} aria-label="Close list">
          ×
        </button>
      </div>
      <ul className="wp-tray__list">
        {cart.map((i) => (
          <li key={i.key}>
            <img src={photoUrl(i.photo)} alt="" />
            <div>
              <strong>{shortPlace(i.photo)}</strong>
              <span>
                {SIZES.find((s) => s.id === i.size)!.label} · {PAPERS.find((p) => p.id === i.paper)!.label}
              </span>
            </div>
            <div className="wp-qty">
              <button type="button" onClick={() => setQty(i.key, i.qty - 1)} aria-label="One fewer">−</button>
              <span>{i.qty}</span>
              <button type="button" onClick={() => setQty(i.key, i.qty + 1)} aria-label="One more">+</button>
            </div>
          </li>
        ))}
      </ul>
      <div className="wp-tray__total">
        <span>Estimated total</span>
        <strong>{inr(total)}</strong>
      </div>
      <p className="wp-tray__note">Shipping is quoted separately. Nothing is charged here.</p>
      <button type="button" className="wp-cta wp-cta--dark wp-cta--block" onClick={copy}>
        {copied ? "Copied — paste it into an email" : "Copy order"}
      </button>
      <a
        className="wp-tray__mail"
        href={`mailto:${EMAIL}?subject=${encodeURIComponent("Print order")}&body=${encodeURIComponent(orderText)}`}
      >
        or email it to {EMAIL}
      </a>
    </aside>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. Postcards                                                               */
/* -------------------------------------------------------------------------- */

/** Landscapes only: a postcard is wider than it is tall. */
const POSTCARD_PHOTOS = ALL_PHOTOS.filter((n) => (ASPECT_RATIOS[n] ?? 1.5) >= 1);

const PostcardMaker: React.FC = () => {
  const [photo, setPhoto] = useState(POSTCARD_PHOTOS[0]);
  const [flipped, setFlipped] = useState(false);
  const [greeting, setGreeting] = useState(true);
  const [message, setMessage] = useState(
    "Wish you were here. The air is thin, the sky is enormous, and the tea is always too sweet."
  );
  const [to, setTo] = useState("");
  const [from, setFrom] = useState("");
  const [busy, setBusy] = useState(false);

  const place = shortPlace(photo);
  const postmarkDate = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase();

  const download = async () => {
    setBusy(true);
    try {
      const blob = await renderPostcard({ photo, greeting, message, to, from, place, postmarkDate });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `postcard-${place.toLowerCase().replace(/\W+/g, "-")}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="wp-postcard">
      <header className="wp-heading wp-heading--light">
        <h1>Postcards</h1>
        <p>Pick a place, turn the card over, write something. Download it and send it to someone.</p>
      </header>

      <div className="wp-pc-layout">
        <div className="wp-pc-stage">
          <div className={`wp-pc${flipped ? " is-flipped" : ""}`}>
            {/* Front */}
            <div className="wp-pc__face wp-pc__front">
              <img src={photoUrl(photo)} alt={LOCATIONS[photo]} />
              {greeting && (
                <div className="wp-pc__greeting">
                  <span>Greetings from</span>
                  <strong>{place}</strong>
                </div>
              )}
            </div>
            {/* Back */}
            <div className="wp-pc__face wp-pc__back">
              <div className="wp-pc__message">
                <textarea
                  value={message}
                  maxLength={240}
                  onChange={(e) => setMessage(e.target.value)}
                  aria-label="Your message"
                  tabIndex={flipped ? 0 : -1}
                />
                <input
                  className="wp-pc__sign"
                  value={from}
                  placeholder="— your name"
                  onChange={(e) => setFrom(e.target.value)}
                  aria-label="From"
                  tabIndex={flipped ? 0 : -1}
                />
              </div>
              <div className="wp-pc__divider" />
              <div className="wp-pc__address">
                <div className="wp-pc__stamp">
                  <img src={photoUrl(photo)} alt="" />
                  <span>₹5</span>
                </div>
                <div className="wp-pc__postmark" aria-hidden="true">
                  <span>{place.toUpperCase()}</span>
                  <span>{postmarkDate}</span>
                </div>
                <textarea
                  className="wp-pc__to"
                  value={to}
                  placeholder={"To\nsomeone who'd like this"}
                  onChange={(e) => setTo(e.target.value)}
                  aria-label="To"
                  rows={3}
                  tabIndex={flipped ? 0 : -1}
                />
                <small className="wp-pc__credit">Photo · {LOCATIONS[photo]} · Karan Kapoor</small>
              </div>
            </div>
          </div>
        </div>

        <div className="wp-pc-panel">
          <div className="wp-pc-actions">
            <button type="button" className="wp-cta wp-cta--dark" onClick={() => setFlipped((f) => !f)}>
              {flipped ? "See the front" : "Turn it over"}
            </button>
            <button type="button" className="wp-cta wp-cta--ghost" onClick={download} disabled={busy}>
              <DownloadGlyph /> {busy ? "Preparing…" : "Download"}
            </button>
          </div>
          <label className="wp-check">
            <input type="checkbox" checked={greeting} onChange={(e) => setGreeting(e.target.checked)} />
            "Greetings from" lettering
          </label>
          <ul className="wp-pc-picker" aria-label="Choose a photo">
            {POSTCARD_PHOTOS.map((n) => (
              <li key={n}>
                <button
                  type="button"
                  className={n === photo ? "is-on" : ""}
                  onClick={() => setPhoto(n)}
                  aria-label={LOCATIONS[n]}
                  aria-pressed={n === photo}
                >
                  <img src={photoUrl(n)} alt="" loading="lazy" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

/**
 * Draws both sides of the postcard, front over back, onto one PNG.
 * The photos are same-origin, so the canvas stays readable.
 */
async function renderPostcard(o: {
  photo: number;
  greeting: boolean;
  message: string;
  to: string;
  from: string;
  place: string;
  postmarkDate: string;
}): Promise<Blob> {
  const W = 1500;
  const H = 1000;
  const GAP = 60;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H * 2 + GAP;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#e9e6df";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const img = await new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = photoUrl(o.photo);
  });
  await document.fonts?.ready;

  const cover = (x: number, y: number, w: number, h: number) => {
    const r = Math.max(w / img.width, h / img.height);
    const sw = w / r;
    const sh = h / r;
    ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
  };

  // Front
  cover(0, 0, W, H);
  if (o.greeting) {
    const grad = ctx.createLinearGradient(0, H * 0.5, 0, H);
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(1, "rgba(0,0,0,0.55)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, H * 0.5, W, H * 0.5);
    ctx.fillStyle = "#fff";
    ctx.font = "italic 500 52px Georgia, serif";
    ctx.fillText("Greetings from", 80, H - 200);
    ctx.font = "800 150px Manrope, sans-serif";
    ctx.fillText(o.place, 72, H - 70, W - 140);
  }

  // Back
  const by = H + GAP;
  ctx.fillStyle = "#fbf8f1";
  ctx.fillRect(0, by, W, H);
  ctx.strokeStyle = "#d9d2c3";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(W / 2, by + 90);
  ctx.lineTo(W / 2, by + H - 90);
  ctx.stroke();

  // Message, wrapped.
  ctx.fillStyle = "#2b2a28";
  ctx.font = "italic 44px Georgia, serif";
  const words = o.message.split(/\s+/);
  let line = "";
  let ly = by + 160;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > W / 2 - 160) {
      ctx.fillText(line, 80, ly);
      line = w;
      ly += 62;
    } else line = test;
  }
  if (line) ctx.fillText(line, 80, ly);
  if (o.from) ctx.fillText(`— ${o.from}`, 80, ly + 90);

  // Stamp
  const sx = W - 80 - 200;
  const sy = by + 80;
  ctx.fillStyle = "#fff";
  ctx.fillRect(sx, sy, 200, 240);
  ctx.save();
  ctx.beginPath();
  ctx.rect(sx + 14, sy + 14, 172, 212);
  ctx.clip();
  const r = Math.max(172 / img.width, 212 / img.height);
  ctx.drawImage(img, (img.width - 172 / r) / 2, (img.height - 212 / r) / 2, 172 / r, 212 / r, sx + 14, sy + 14, 172, 212);
  ctx.restore();

  // Postmark
  ctx.strokeStyle = "rgba(60,60,80,0.55)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(sx - 40, sy + 150, 95, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "rgba(60,60,80,0.7)";
  ctx.font = "700 26px Manrope, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(o.place.toUpperCase().slice(0, 14), sx - 40, sy + 140);
  ctx.fillText(o.postmarkDate, sx - 40, sy + 176);
  ctx.textAlign = "left";

  // Address lines
  ctx.strokeStyle = "#cfc7b6";
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const y = by + 560 + i * 110;
    ctx.beginPath();
    ctx.moveTo(W / 2 + 80, y);
    ctx.lineTo(W - 80, y);
    ctx.stroke();
  }
  ctx.fillStyle = "#2b2a28";
  ctx.font = "44px Georgia, serif";
  o.to
    .split("\n")
    .slice(0, 3)
    .forEach((t, i) => ctx.fillText(t, W / 2 + 90, by + 545 + i * 110, W / 2 - 180));

  ctx.fillStyle = "#8a8478";
  ctx.font = "500 22px Manrope, sans-serif";
  ctx.fillText(`Photo · ${LOCATIONS[o.photo]} · Karan Kapoor`, W / 2 + 80, by + H - 60);

  return new Promise((res) => canvas.toBlob((b) => res(b!), "image/png"));
}

/* -------------------------------------------------------------------------- */
/* Glyphs                                                                     */
/* -------------------------------------------------------------------------- */

const DownloadGlyph: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 4v12M6 11l6 6 6-6M5 20h14" />
  </svg>
);
