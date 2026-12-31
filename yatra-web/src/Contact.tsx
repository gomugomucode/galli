import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Content } from "./Content";
import { messageLinks, type Entry } from "./model";
const schema = z.string().trim().min(1, "Write your message first.").max(1200);
export default function Contact({ nodes }: { nodes: Entry[] }) {
  const { register, watch, setValue } = useForm({
    defaultValues: { message: "", topic: "A question about Yatra" },
  });
  const [opened, setOpened] = useState(false),
    [status, setStatus] = useState(""),
    [prompt, setPrompt] = useState("What would you like to know?");
  const message = watch("message"),
    topic = watch("topic"),
    links = messageLinks(topic, message);
  return (
    <Content
      nodes={nodes}
      edit={(n, p) => {
        const id = n.attrs.id;
        if (n.tag === "input" && n.attrs.type === "radio")
          p.onChange = () => {
            setValue("topic", n.attrs.value);
            setPrompt(n.attrs["data-ask"]);
          };
        if (id === "now" || id === "answer") return null;
        if (id === "bymail") p.hidden = false;
        if (n.tag === "form")
          p.onSubmit = (e: React.FormEvent) => e.preventDefault();
        if (id === "msg")
          return (
            <textarea
              id="msg"
              aria-label="Your message"
              placeholder={prompt}
              maxLength={1200}
              {...register("message")}
            />
          );
        if (id === "send" || id === "other") {
          p.href = id === "send" ? links.gmail : links.mail;
          p.onClick = (e: React.MouseEvent) => {
            if (!schema.safeParse(message).success) {
              e.preventDefault();
              setStatus("Write your message first.");
              document.getElementById("msg")?.focus();
            } else {
              setOpened(true);
              setStatus("Your email draft is ready.");
            }
          };
        }
        if (id === "after") p.hidden = !opened;
        if (id === "said" || id === "hint")
          return id === "hint" ? (
            <p id="hint" aria-live="polite">
              {status}
            </p>
          ) : null;
        if (id === "copy" || id === "copyat")
          p.onClick = async () => {
            try {
              await navigator.clipboard.writeText(
                id === "copy" ? message : "hello@yatrakathmandu.com",
              );
              setStatus("Copied.");
            } catch {
              setStatus("Copy is unavailable in this browser.");
            }
          };
      }}
    />
  );
}
