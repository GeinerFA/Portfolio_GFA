"use client";

import { useLenis } from "lenis/react";
import { Download, LockKeyhole, Menu, X } from "lucide-react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/#proyectos", label: "Proyectos" },
  { href: "/#servicios", label: "Servicios" },
  { href: "/#tecnologias", label: "Tecnologías" },
  { href: "/#sobre-mi", label: "Sobre mí" },
  { href: "/#trayectoria", label: "Trayectoria" },
  { href: "/#contacto", label: "Contacto" },
];

const ease = [0.76, 0, 0.24, 1] as const;

export function Navbar({ name, cvUrl }: { name: string; cvUrl: string | null }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const lenis = useLenis();
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const [active, setActive] = useState<string | null>(null);
  const isHome = pathname === "/";

  // Sección activa: la última cuyo inicio ya pasó el 40 % superior de la pantalla.
  const updateActive = useCallback(() => {
    if (!isHome) return setActive(null);
    const line = window.innerHeight * 0.4;
    let current: string | null = null;
    for (const item of NAV) {
      const el = document.getElementById(item.href.slice(2));
      if (el && el.getBoundingClientRect().top <= line) current = item.href;
    }
    setActive(current);
  }, [isHome]);

  // Cálculo inicial (y al cambiar de página), después de que el layout esté listo.
  useEffect(() => {
    const frame = requestAnimationFrame(updateActive);
    return () => cancelAnimationFrame(frame);
  }, [updateActive]);

  // La barra queda siempre visible; al bajar solo gana el fondo con blur.
  useMotionValueEvent(scrollY, "change", (y) => {
    setScrolled(y > 24);
    updateActive();
  });

  // Cierra el menú al navegar
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      // El enlace enfocado desaparece con el menú: el foco vuelve al botón que lo abrió.
      toggleRef.current?.focus({ preventScroll: true });
    };
    lenis?.stop();
    window.addEventListener("keydown", onKey);
    return () => {
      lenis?.start();
      window.removeEventListener("keydown", onKey);
    };
  }, [open, lenis]);

  // Con el menú abierto, el resto de la página queda inerte: Tab y el lector de pantalla no llegan a lo tapado.
  useEffect(() => {
    const header = headerRef.current;
    if (!open || !header?.parentElement) return;
    const covered = [...header.parentElement.children].filter(
      (el): el is HTMLElement => el instanceof HTMLElement && el !== header && el.id !== "mobile-menu" && !el.inert,
    );
    for (const el of covered) el.inert = true;
    return () => {
      for (const el of covered) el.inert = false;
    };
  }, [open]);

  // El menú solo existe por debajo de `lg`: si la ventana crece (p. ej. al girar una tablet), se cierra.
  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 64rem)");
    const onChange = () => desktop.matches && setOpen(false);
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, [open]);

  return (
    <>
      <header ref={headerRef} className="fixed inset-x-0 top-0 z-50">
        <div
          className={cn(
            "transition-[background-color,border-color,backdrop-filter] duration-500",
            scrolled || open
              ? "border-b border-line/60 bg-ink/60 backdrop-blur-xl backdrop-saturate-150"
              : "border-b border-transparent",
          )}
          // En la app instalada en iOS el contenido queda debajo de la barra de estado (viewportFit: cover):
          // el padding baja el menú sin dejar un hueco sin fondo arriba.
          style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
        >
          <nav className="container-x flex h-16 items-center justify-between md:h-20" aria-label="Principal">
            <Link href="/" aria-label={`${name}, ir al inicio`} className="relative z-[60] block transition-opacity hover:opacity-80">
              <Image src="/logo.png" alt="" width={427} height={160} priority className="h-7 w-auto md:h-9" />
            </Link>

            <ul className="hidden items-center gap-5 lg:flex xl:gap-8">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active === item.href ? "location" : undefined}
                    className={cn(
                      "group relative flex items-center gap-2 py-1 text-sm transition-colors hover:text-paper",
                      active === item.href ? "text-paper" : "text-paper/70",
                    )}
                  >
                    {active === item.href && (
                      <motion.span
                        layoutId="nav-active-dot"
                        className="size-1.5 rounded-full bg-accent"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                    {item.label}
                    <span className="absolute inset-x-0 -bottom-0.5 h-px origin-right scale-x-0 bg-paper transition-transform duration-500 ease-out-expo group-hover:origin-left group-hover:scale-x-100" />
                  </Link>
                </li>
              ))}
            </ul>

            <div className="relative z-[60] flex items-center gap-3">
              {cvUrl && (
                <a
                  href={cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden items-center gap-2 rounded-full bg-paper px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-accent lg:inline-flex"
                >
                  <Download className="size-4" aria-hidden />
                  Descargar CV
                </a>
              )}
              <Link
                href="/admin"
                prefetch={false}
                aria-label="Panel administrativo"
                title="Panel administrativo"
                className="hidden size-10 items-center justify-center rounded-full border border-line text-paper/70 transition-colors hover:border-paper/50 hover:text-paper lg:inline-flex"
              >
                <LockKeyhole className="size-4" aria-hidden />
              </Link>
              <button
                ref={toggleRef}
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-controls="mobile-menu"
                aria-label={open ? "Cerrar menú" : "Abrir menú"}
                className="inline-flex size-10 items-center justify-center rounded-full border border-line lg:hidden"
              >
                {open ? <X className="size-5" /> : <Menu className="size-5" />}
              </button>
            </div>
          </nav>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            // Lenis bloquea la rueda y el táctil con el menú abierto; este atributo deja desplazar el menú.
            data-lenis-prevent
            className="fixed inset-0 z-40 flex flex-col justify-between gap-10 overflow-y-auto overscroll-contain bg-ink px-4 pb-[calc(2.5rem+env(safe-area-inset-bottom,0px))] pt-[calc(7rem+env(safe-area-inset-top,0px))] lg:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.7, ease }}
          >
            <ul className="flex shrink-0 flex-col gap-2">
              {NAV.map((item, i) => (
                <li key={item.href} className="overflow-hidden">
                  <motion.div
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "100%" }}
                    transition={{ duration: 0.7, delay: 0.15 + i * 0.06, ease }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="text-display flex items-baseline gap-4 pb-[0.12em] text-[clamp(2.75rem,13vw,5rem)]"
                    >
                      <span className="font-mono text-xs text-muted">0{i + 1}</span>
                      {item.label}
                    </Link>
                  </motion.div>
                </li>
              ))}
            </ul>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.45 }}
              className="flex shrink-0 gap-3"
            >
              {cvUrl && (
                <a
                  href={cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-paper px-6 py-4 font-medium text-ink"
                >
                  <Download className="size-4" aria-hidden />
                  Descargar CV
                </a>
              )}
              <Link
                href="/admin"
                prefetch={false}
                onClick={() => setOpen(false)}
                className={cn(
                  "inline-flex items-center justify-center gap-2 rounded-full border border-line py-4 font-medium text-paper/80",
                  cvUrl ? "px-5" : "flex-1 px-6",
                )}
              >
                <LockKeyhole className="size-4" aria-hidden />
                Panel admin
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
