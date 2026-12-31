import { useState, useRef } from "react";
import { LazyMotion, domAnimation, m } from "framer-motion";
import { X } from "lucide-react";
import { Content } from "./Content";
import { official, rideLink, type Entry } from "./model";
const backdrops: Record<string, string> = {
  day: "/places/img/basantapur-durbar-square-game.webp",
  gold: "/places/img/patan-durbar-square-game.webp",
  dusk: "/places/img/boudhanath-game.webp",
};
const previews: Record<string, string> = {
  "view_first.webp": "asan-game",
  "view_chase.webp": "dharahara-game",
  "time_day.webp": "basantapur-durbar-square-game",
  "time_gold.webp": "patan-durbar-square-game",
  "time_dusk.webp": "boudhanath-game",
  "c4d7eda0c26229.webp": "kirtipur-game",
  "5c2cca834f0c13.webp": "swayambhunath-game",
};
export default function Launcher({
  nodes,
  path,
}: {
  nodes: Entry[];
  path?: string;
}) {
  const [time, setTime] = useState("day"),
    [view, setView] = useState("chase");
  const [rider, setRider] = useState("he"),
    [bike, setBike] = useState("classic"),
    [coffee, setCoffee] = useState(false);
  const modal = useRef<HTMLDialogElement>(null);
  const pokhara = (path ?? location.pathname) === "/pokhara/";
  return (
    <>
      <LazyMotion features={domAnimation}>
        <m.div
          id="still"
          initial={false}
          animate={{ opacity: 1 }}
          style={{ backgroundImage: "url(" + backdrops[time] + ")" }}
        />
      </LazyMotion>
      <div id="ui">
        <Content
          nodes={nodes}
          edit={(n, p, children) => {
            const id = n.attrs.id;
            if (n.tag === "img" && /who_|bike_/.test(n.attrs.src)) return null;
            if (n.tag === "img" && n.attrs.src.includes("/tex/")) {
              const filename = n.attrs.src.split("/").pop() || "";
              p.src =
                "/places/img/" + (previews[filename] || "asan-game") + "-preview.webp";
              p.loading = "lazy";
              p.decoding = "async";
            }
            if (id === "title") {
              p.className = n.attrs.class.replace("wait", "ready");
              p["data-time"] = time;
            }
            if (id === "lword") return <span id={id}>Ready to ride</span>;
            if (id === "gotxt")
              return (
                <p id={id} role="status">
                  {pokhara ? "Pokhara" : "Kathmandu"}
                </p>
              );
            if (id === "go") {
              p.disabled = false;
              p.onClick = () =>
                location.assign(
                  rideLink(
                    location.pathname,
                    time,
                    view,
                    location.hash,
                    rider,
                    bike,
                  ),
                );
            }
            if (id === "exit0")
              p.onClick = () => location.assign(official + "/bye.html");
            if (id === "sup0") p.onClick = () => modal.current?.showModal();
            if (id === "city0")
              return (
                <div id="city0">
                  {children.map((child, i) => (
                    <span key={i} style={{ display: "contents" }}>
                      {child}
                    </span>
                  ))}
                </div>
              );
            if (
              n.tag === "button" &&
              "aria-pressed" in n.attrs &&
              !n.attrs["data-v"] &&
              !n.attrs["data-t"]
            ) {
              const label = JSON.stringify(n.children);
              if (label.includes("who_")) {
                const choice = label.includes("who_she") ? "she" : "he";
                p["aria-pressed"] = rider === choice;
                p.onClick = () => setRider(choice);
                return;
              }
              if (label.includes("bike_")) {
                const choice = label.match(/bike_(\w+)/)?.[1] || "classic";
                p["aria-pressed"] = bike === choice;
                p.onClick = () => setBike(choice);
                return;
              }
              const isPokhara = label.includes("Pokhara");
              p["aria-pressed"] = isPokhara === pokhara;
              p.onClick = () => location.assign(isPokhara ? "/pokhara/" : "/");
            }
            const v = n.attrs["data-v"],
              t = n.attrs["data-t"];
            if (t || v) {
              const active = t ? t === time : v === view;
              p["aria-pressed"] = active;
              p.className = "seg vcard" + (active ? " on" : "");
              p.onClick = () => (t ? setTime(t) : setView(v));
            }
            if (
              n.tag === "button" &&
              (n.attrs.class === "shut" || n.children.includes("Close"))
            )
              p.onClick = () =>
                document.querySelector("details")?.removeAttribute("open");
          }}
        />
      </div>
      <dialog ref={modal} className="support-dialog" aria-label="Support Yatra">
        <button
          aria-label="Close support"
          onClick={() => modal.current?.close()}
        >
          <X size={20} />
        </button>
        <h2>Help us build more</h2>
        <p>
          We want to add more areas and places of Nepal. Your support helps us
          make them.
        </p>
        {coffee ? (
          <p>
            <a
              href="https://buymeacoffee.com/yatra"
              target="_blank"
              rel="noopener"
            >
              Buy Me a Coffee
            </a>
          </p>
        ) : (
          <p>
            On your phone, open eSewa and tap Scan &amp; Pay.{" "}
            <a
              href={official + "/support/ba2f9f78db03a5.png"}
              target="_blank"
              rel="noopener"
            >
              Open QR
            </a>
          </p>
        )}
        <button type="button" onClick={() => setCoffee(!coffee)}>
          {coffee
            ? "In Nepal? Pay with eSewa"
            : "Outside Nepal? Buy Me a Coffee"}
        </button>
      </dialog>
    </>
  );
}
