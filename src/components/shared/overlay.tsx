"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useEffect, useRef, type ReactNode } from "react";

// Portals keep focus, scroll locking and Escape handling consistent across surfaces.
export function Overlay({ title, onClose, children, className }: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  className: string;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const previous = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const viewport = window.visualViewport;
    const resize = () => {
      if (!viewport || !panel.current) return;
      panel.current.style.setProperty("--visible-height", viewport.height + "px");
      panel.current.style.setProperty("--visible-top", viewport.offsetTop + "px");
    };
    resize();
    viewport?.addEventListener("resize", resize);
    viewport?.addEventListener("scroll", resize);
    window.addEventListener("hashchange", onClose);
    return () => {
      viewport?.removeEventListener("resize", resize);
      viewport?.removeEventListener("scroll", resize);
      window.removeEventListener("hashchange", onClose);
    };
  }, [onClose]);

  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-navy-950/55" />
        <Dialog.Content
          ref={panel}
          aria-describedby={undefined}
          onOpenAutoFocus={() => { previous.current = document.activeElement as HTMLElement; }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            previous.current?.focus({ preventScroll: true });
          }}
          className={"fixed z-[81] bg-white shadow-xl outline-none " + className}
        >
          <Dialog.Title className="sr-only">{title}</Dialog.Title>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
