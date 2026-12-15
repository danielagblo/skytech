"use client";

import { PDFDocument } from "pdf-lib";
import { createRoot } from "react-dom/client";
import type { ReactElement } from "react";

const PAGE_W = 595.28;
const PAGE_H = 841.89;

function waitForImages(root: ParentNode) {
  const images = Array.from(root.querySelectorAll("img"));
  return Promise.all(
    images.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete && img.naturalWidth > 0) {
            resolve();
            return;
          }
          img.addEventListener("load", () => resolve(), { once: true });
          img.addEventListener("error", () => resolve(), { once: true });
        }),
    ),
  );
}

async function articleToPng(article: HTMLElement) {
  const { toPng } = await import("html-to-image");
  return toPng(article, {
    cacheBust: true,
    pixelRatio: 2,
    backgroundColor: "#ffffff",
    width: article.offsetWidth,
    height: article.offsetHeight,
  });
}

export async function pngDataUrlToPdfBlob(dataUrl: string) {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([PAGE_W, PAGE_H]);
  const base64 = dataUrl.split(",")[1] ?? "";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  const image = await pdf.embedPng(bytes);
  const pageRatio = PAGE_W / PAGE_H;
  const imageRatio = image.width / image.height;
  const width = imageRatio > pageRatio ? PAGE_W : PAGE_H * imageRatio;
  const height = imageRatio > pageRatio ? PAGE_W / imageRatio : PAGE_H;
  page.drawImage(image, {
    x: (PAGE_W - width) / 2,
    y: (PAGE_H - height) / 2,
    width,
    height,
  });
  const saved = await pdf.save();
  const copy = new Uint8Array(saved.byteLength);
  copy.set(saved);
  return new Blob([copy], { type: "application/pdf" });
}

/** Paint the same React preview used on screen, then save that picture as a one-page PDF. */
export async function captureReactPreview(element: ReactElement) {
  const host = document.createElement("div");
  host.setAttribute("aria-hidden", "true");
  host.style.cssText =
    "position:fixed;left:0;top:0;width:794px;z-index:-1;pointer-events:none;opacity:0;background:#ffffff;";
  document.body.appendChild(host);
  const root = createRoot(host);
  try {
    root.render(element);
    const article = await new Promise<HTMLElement>((resolve, reject) => {
      const started = Date.now();
      const tick = () => {
        const found = host.querySelector("article");
        if (found instanceof HTMLElement) {
          resolve(found);
          return;
        }
        if (Date.now() - started > 4000) {
          reject(new Error("Preview is not ready."));
          return;
        }
        requestAnimationFrame(tick);
      };
      tick();
    });
    await waitForImages(article);
    if (document.fonts?.ready) await document.fonts.ready;
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => resolve());
    });
    const dataUrl = await articleToPng(article);
    return pngDataUrlToPdfBlob(dataUrl);
  } finally {
    root.unmount();
    host.remove();
  }
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function openBlob(blob: Blob) {
  const url = URL.createObjectURL(blob);
  window.open(url, "_blank", "noopener,noreferrer");
}
