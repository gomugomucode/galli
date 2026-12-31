export const official = import.meta.env.VITE_GAME_ORIGIN || "https://yatrakathmandu.com";
export type Entry =
  string | { tag: string; attrs: Record<string, string>; children: Entry[] };
export function rideLink(
  path: string,
  time: string,
  view: string,
  hash = "",
  rider = "he",
  bike = "classic",
) {
  const url = new URL(path, official);
  url.searchParams.set("t", time);
  url.searchParams.set("v", view);
  url.searchParams.set("rider", rider);
  url.searchParams.set("bike", bike);
  url.hash = hash;
  return url.href;
}
export function messageLinks(topic: string, body: string) {
  const address = "hello@yatrakathmandu.com";
  return {
    gmail:
      "https://mail.google.com/mail/?" +
      new URLSearchParams({
        view: "cm",
        fs: "1",
        to: address,
        su: topic,
        body,
      }),
    mail:
      "mailto:" +
      address +
      "?" +
      new URLSearchParams({ subject: topic, body })
        .toString()
        .replaceAll("+", "%20"),
  };
}

