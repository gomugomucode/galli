import type { ComponentType } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import {
  createBrowserRouter,
  RouterProvider,
  useLoaderData,
  useRouteError,
  isRouteErrorResponse,
} from "react-router-dom";
import index from "./routes.json";
import { Content } from "./Content";
import type { Entry } from "./model";
import "./base.css";
const loadLauncher = () => import("./Launcher");
const screens: Record<
  string,
  () => Promise<{ default: ComponentType<{ nodes: Entry[] }> }>
> = {
  home: loadLauncher,
  pokhara: loadLauncher,
  contact: () => import("./Contact"),
  "my-street": () => import("./Street"),
};
const routes: Record<
  string,
  { slug: string; title: string; description: string }
> = index;
async function load() {
  const path = location.pathname,
    meta = routes[path] || routes[path + "/"];
  if (!meta) throw new Response("Page not found", { status: 404 });
  const file = "/content/" + meta.slug;
  const [response, view] = await Promise.all([
    fetch(file + ".json"),
    screens[meta.slug]?.(),
  ]);
  if (!response.ok) throw new Error("Could not load this page.");
  let style = document.querySelector<HTMLLinkElement>("link[data-page]");
  if (style?.getAttribute("href") !== file + ".css") {
    style?.remove();
    style = document.createElement("link");
    style.rel = "stylesheet";
    style.href = file + ".css";
    style.dataset.page = "";
    await new Promise<void>((ok, fail) => {
      style!.onload = () => ok();
      style!.onerror = fail;
      document.head.append(style!);
    });
  }
  document.title = meta.title;
  for (const [key, value] of [
    ['name="description"', meta.description],
    ['property="og:title"', meta.title],
    ['property="og:description"', meta.description],
  ])
    document.querySelector("meta[" + key + "]")?.setAttribute("content", value);
  return {
    Page: view?.default ?? Content,
    nodes: (await response.json()) as Entry[],
  };
}
function Screen() {
  const { Page, nodes } = useLoaderData() as Awaited<ReturnType<typeof load>>;
  return <Page nodes={nodes} />;
}
function ErrorPage() {
  const e = useRouteError();
  return (
    <main>
      <h1>
        {isRouteErrorResponse(e) && e.status === 404
          ? "Page not found"
          : "Unable to open page"}
      </h1>
      <a href="/">Return to Yatra</a>{" "}
      <button onClick={() => location.reload()}>Try again</button>
    </main>
  );
}
async function boot() {
  let data;
  try {
    data = await load();
  } catch {
    /* The route boundary handles failed loads. */
  }
  const router = createBrowserRouter(
    [
      {
        id: "page",
        path: "*",
        loader: load,
        Component: Screen,
        ErrorBoundary: ErrorPage,
        HydrateFallback: () => <p role="status">Loading…</p>,
      },
    ],
    { hydrationData: data ? { loaderData: { page: data } } : undefined },
  );
  const root = document.getElementById("root")!;
  const prerendered = root.firstElementChild;
  const app = <RouterProvider router={router} />;
  if (data && prerendered instanceof HTMLElement && prerendered.inert) {
    prerendered.inert = false;
    hydrateRoot(prerendered, app);
  } else {
    createRoot(root).render(app);
  }
}
void boot();

