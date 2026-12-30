"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import "./notice.css";

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
type Notice = { title: string; message: string; action?: string };
const NoticeContext = createContext<
  ((notice: Notice) => Promise<boolean>) | null
>(null);
export function useConfirmation() {
  const ask = useContext(NoticeContext);
  if (!ask) throw new Error("NoticeProvider is missing");
  return ask;
}
function validation(field: Field): Notice {
  const label = field.labels?.[0];
  const name =
    field.getAttribute("aria-label") ||
    Array.from(label?.childNodes ?? [])
      .filter((n) => n.nodeType === Node.TEXT_NODE)
      .map((n) => n.textContent)
      .join(" ")
      .replace(/\s+/g, " ")
      .replace(/\s*\*\s*$/, "")
      .trim() ||
    field.getAttribute("placeholder");
  const v = field.validity;
  let message = "Lütfen geçerli bir değer girin.";
  if (v.badInput) message = "Lütfen geçerli bir sayı girin.";
  else if (v.valueMissing)
    message =
      field instanceof HTMLSelectElement ||
      ["checkbox", "radio"].includes(field.type)
        ? "Lütfen bir seçim yapın."
        : "Bu alanı doldurun.";
  else if (v.typeMismatch && field.type === "email")
    message = "Geçerli bir e-posta adresi girin.";
  else if (v.typeMismatch && field.type === "url")
    message = "Geçerli bir bağlantı girin.";
  else if (v.tooShort && "minLength" in field)
    message = "En az " + field.minLength + " karakter girin.";
  else if (v.tooLong && "maxLength" in field)
    message = "En fazla " + field.maxLength + " karakter girin.";
  else if (v.rangeUnderflow && "min" in field)
    message = "En az " + field.min + " değerini girin.";
  else if (v.rangeOverflow && "max" in field)
    message = "En fazla " + field.max + " değerini girin.";
  else if (v.stepMismatch && "step" in field)
    message =
      field.step && field.step !== "1"
        ? "Lütfen " + field.step + " aralıklarla bir değer girin."
        : "Lütfen bir tam sayı girin.";
  else if (v.customError) message = field.validationMessage;
  return {
    title:
      name && name.length < 75
        ? name + " alanını kontrol edin"
        : "Formu kontrol edin",
    message,
  };
}
export default function NoticeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const resolve = useRef<((ok: boolean) => void) | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const path = usePathname();
  function show(data: Notice) {
    if (resolve.current) return Promise.resolve(false);
    return new Promise<boolean>((done) => {
      resolve.current = done;
      setNotice(data);
    });
  }
  useEffect(() => {
    const node = dialog.current!;
    function invalid(e: Event) {
      const field = e.target;
      if (!(
        field instanceof HTMLInputElement ||
        field instanceof HTMLTextAreaElement ||
        field instanceof HTMLSelectElement
      ))
        return;
      e.preventDefault();
      if (resolve.current) return;
      void show(validation(field)).then(() => {
        if (field.isConnected) field.focus();
      });
    }
    document.addEventListener("invalid", invalid, true);
    return () => {
      document.removeEventListener("invalid", invalid, true);
      if (node.open) node.close("cancel");
    };
  }, [path]);
  useEffect(() => {
    if (notice) {
      const node = dialog.current!;
      node.returnValue = "cancel";
      node.showModal();
    }
  }, [notice]);
  return (
    <NoticeContext.Provider value={show}>
      {children}
      <dialog
        ref={dialog}
        className="site-notice"
        role="alertdialog"
        aria-labelledby="notice-title"
        aria-describedby="notice-text"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close("cancel");
        }}
        onClose={(e) => {
          const done = resolve.current;
          resolve.current = null;
          setNotice(null);
          done?.(e.currentTarget.returnValue === "ok");
        }}
      >
        {notice && (
          <div className="notice-body">
            <span aria-hidden="true" className="material-symbols-outlined">
              {notice.action ? "warning" : "info"}
            </span>
            <h2 id="notice-title">{notice.title}</h2>
            <p id="notice-text">{notice.message}</p>
            <div className="notice-actions">
              {notice.action && (
                <button
                  type="button"
                  onClick={() => dialog.current?.close("cancel")}
                >
                  Vazgeç
                </button>
              )}
              <button
                type="button"
                className={notice.action ? "danger" : "accept"}
                onClick={() => dialog.current?.close("ok")}
              >
                {notice.action ?? "Tamam"}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </NoticeContext.Provider>
  );
}
