import { useEffect, useRef, useState } from "react";
import type L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Content } from "./Content";
import type { Entry } from "./model";
const locations: Record<string, [number, number]> = {
  Kathmandu: [27.7172, 85.324],
  Pokhara: [28.2096, 83.9856],
  Mustang: [28.783, 83.731],
  Asan: [27.7074, 85.3122],
  Thamel: [27.715, 85.312],
  Boudhanath: [27.7215, 85.362],
  Lakeside: [28.211, 83.959],
};
export default function Street({ nodes }: { nodes: Entry[] }) {
  const library = useRef<typeof L | null>(null);
  const host = useRef<HTMLDivElement>(null),
    map = useRef<L.Map | null>(null),
    pin = useRef<L.CircleMarker | null>(null);
  const [town, setTown] = useState("Kathmandu"),
    [name, setName] = useState(""),
    [point, setPoint] = useState<[number, number] | null>(null),
    [files, setFiles] = useState<File[]>([]),
    [consent, setConsent] = useState(false),
    [note, setNote] = useState(""),
    [error, setError] = useState(""),
    [saved, setSaved] = useState(false),
    [query, setQuery] = useState(false);
  useEffect(() => {
    if (!host.current || saved) return;
    const element = host.current;
    let active = true;
    import("leaflet")
      .then(({ default: L }) => {
        if (!active) return;
        library.current = L;
        const m = L.map(element).setView(locations[town], 14);
        map.current = m;
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution:
            '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        }).addTo(m);
        m.on("click", (e) => setPoint([e.latlng.lat, e.latlng.lng]));
      })
      .catch(() =>
        setError(
          "The map could not load. Choose a location from the search results.",
        ),
      );
    return () => {
      active = false;
      map.current?.remove();
      map.current = null;
      pin.current = null;
    };
  }, [town, saved]);
  useEffect(() => {
    const L = library.current;
    if (map.current && point && L) {
      pin.current?.remove();
      pin.current = L.circleMarker(point, {
        radius: 7,
        color: "#b23a24",
      }).addTo(map.current);
    }
  }, [point]);
  if (saved)
    return (
      <main>
        <h1>Saved on this device</h1>
        <p>
          Your local receipt records {files.length} photo(s) for {name || town}.
          Your photos stayed in this browser session.
        </p>
        <button
          className="go"
          onClick={() => {
            setSaved(false);
            setConsent(false);
            setFiles([]);
            setPoint(null);
            setName("");
            setNote("");
          }}
        >
          Add another street
        </button>{" "}
        <a href="/">Play Yatra</a>
      </main>
    );
  const matches = Object.keys(locations).filter((s) =>
    s.toLowerCase().includes(name.trim().toLowerCase()),
  );
  function save() {
    if (!point || !files.length || !consent) {
      setError(
        "Choose a map location, add one to four photos, and confirm permission.",
      );
      return;
    }
    try {
      localStorage.setItem(
        "yatra.street.receipt",
        JSON.stringify({
          town,
          name,
          point,
          note,
          photos: files.length,
          date: new Date().toISOString(),
        }),
      );
      setSaved(true);
    } catch {
      setError("Your browser could not save the local receipt.");
    }
  }
  return (
    <Content
      nodes={nodes}
      edit={(n, p) => {
        if (n.tag === "form")
          p.onSubmit = (e: React.FormEvent) => {
            e.preventDefault();
            save();
          };
        if (
          n.attrs.id === "done" ||
          n.attrs.id === "sent" ||
          n.tag === "details"
        )
          return null;
        if (n.attrs.name === "town") {
          p.checked = n.attrs.value === town;
          delete p.defaultChecked;
          p.onChange = () => {
            setTown(n.attrs.value);
            setPoint(null);
            setName("");
            setQuery(false);
          };
        }
        if (n.attrs.class === "find")
          return (
            <div className="find">
              <label htmlFor="name">Street or area</label>
              <input
                id="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setQuery(true);
                }}
                placeholder="Search your street or area"
              />
              {query && name && (
                <ul aria-label="Matching locations">
                  {matches.length ? (
                    matches.map((s) => (
                      <li key={s}>
                        <button
                          type="button"
                          onClick={() => {
                            setName(s);
                            setPoint(locations[s]);
                            map.current?.setView(locations[s], 16);
                            setQuery(false);
                          }}
                        >
                          {s}
                        </button>
                      </li>
                    ))
                  ) : (
                    <li>No local match. Select a point on the map.</li>
                  )}
                </ul>
              )}
            </div>
          );
        if (n.attrs.class === "map")
          return (
            <section>
              <div ref={host} style={{ height: 300 }} aria-label="Street map" />
              <button
                type="button"
                onClick={() => {
                  const center = map.current?.getCenter();
                  if (center) setPoint([center.lat, center.lng]);
                }}
              >
                Use map centre
              </button>
              <p aria-live="polite">
                {point
                  ? point.map((v) => v.toFixed(5)).join(", ")
                  : "Tap your street on the map"}
              </p>
            </section>
          );
        if (n.attrs.class === "ph no")
          return (
            <div className={"ph" + (files.length ? "" : " no")}>
              {files.map((file, i) => (
                <Photo
                  key={i}
                  file={file}
                  remove={() => setFiles(files.filter((_, j) => j !== i))}
                />
              ))}
              {files.length < 4 && (
                <label id="add">
                  <b>+</b>Add photos
                  <input
                    aria-label="Add street photos"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => {
                      const added = Array.from(e.target.files || []);
                      if (
                        added.length + files.length > 4 ||
                        added.some((f) => !f.type.startsWith("image/"))
                      ) {
                        setError("Choose up to four images.");
                        return;
                      }
                      setFiles([...files, ...added]);
                      setError("");
                      e.target.value = "";
                    }}
                  />
                </label>
              )}
            </div>
          );
        if (n.attrs.id === "ok")
          p.onChange = (e: React.ChangeEvent<HTMLInputElement>) =>
            setConsent(e.target.checked);
        if (n.attrs.id === "note")
          p.onChange = (e: React.ChangeEvent<HTMLTextAreaElement>) =>
            setNote(e.target.value);
        if (n.attrs.id === "send")
          return (
            <>
              <p>
                {files.length} photos selected. This local demo saves a receipt
                on this device.
              </p>
              <button className="go red" type="submit">
                Save locally
              </button>
            </>
          );
        if (n.attrs.id === "bad") return <p role="alert">{error}</p>;
      }}
    />
  );
}

function Photo({ file, remove }: { file: File; remove: () => void }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const src = URL.createObjectURL(file);
    setUrl(src);
    return () => URL.revokeObjectURL(src);
  }, [file]);
  return (
    <div>
      {url && <img src={url} alt={file.name} />}
      <button
        type="button"
        aria-label={"Remove " + file.name}
        onClick={remove}
      />
    </div>
  );
}
