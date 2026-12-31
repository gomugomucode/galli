import { createElement, Fragment, useEffect, type ReactNode } from "react";
import { official, type Entry } from "./model";
export type ElementEntry = Exclude<Entry, string>;
type Edit = (
  node: ElementEntry,
  props: Record<string, unknown>,
  children: ReactNode[],
) => ReactNode | undefined;
const mapping: Record<string, string> = {
  class: "className",
  for: "htmlFor",
  srcset: "srcSet",
  fetchpriority: "fetchPriority",
  tabindex: "tabIndex",
  maxlength: "maxLength",
  autocomplete: "autoComplete",
  spellcheck: "spellCheck",
  autocapitalize: "autoCapitalize",
  datetime: "dateTime",
  crossorigin: "crossOrigin",
  readonly: "readOnly",
  novalidate: "noValidate",
  checked: "defaultChecked",
};
const empty = new Set(["img", "br", "hr", "input", "source", "wbr"]);
export function Content({ nodes, edit }: { nodes: Entry[]; edit?: Edit }) {
  useEffect(() => {
    document.documentElement.dataset.ready = "true";
    return () => {
      delete document.documentElement.dataset.ready;
    };
  }, []);
  function render(n: Entry, index: number): ReactNode {
    if (typeof n === "string") return n;
    const props: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(n.attrs)) {
      if (k === "style") {
        const style = Object.fromEntries(
          v
            .split(";")
            .filter((x) => x.includes(":"))
            .map((x) => {
              const pos = x.indexOf(":");
              const property = x.slice(0, pos).trim();
              return [
                property.startsWith("--")
                  ? property
                  : property.replace(/-([a-z])/g, (_, a) => a.toUpperCase()),
                x.slice(pos + 1).trim(),
              ];
            }),
        );
        props.style = style;
      } else
        props[mapping[k] || k] = [
          "hidden",
          "open",
          "checked",
          "disabled",
          "multiple",
          "required",
          "readonly",
          "novalidate",
        ].includes(k)
          ? true
          : v;
    }
    if (
      n.tag === "a" &&
      typeof props.href === "string" &&
      props.href.startsWith("/#at=")
    )
      props.href = official + props.href;
    const children = n.children.map(render);
    const custom = edit?.(n, props, children);
    return (
      <Fragment key={index}>
        {custom === undefined
          ? createElement(n.tag, props, ...(empty.has(n.tag) ? [] : children))
          : custom}
      </Fragment>
    );
  }
  return <>{nodes.map(render)}</>;
}
