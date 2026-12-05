"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { navLinks, contact } from "@/lib/site";
import { profile } from "@/lib/content";
import { getLenis } from "@/components/motion/SmoothScroll";
import Availability from "./Availability";
import Logo from "./Logo";

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openedAt, setOpenedAt] = useState(pathname);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Close the menu when the route changes (adjusting state during render,
  // rather than in an effect, avoids a stale frame).
  if (open && openedAt !== pathname) {
    setOpen(false);
  }

  // Hide on scroll down, reveal on scroll up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      setHidden(y > 160 && y > last);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Menu: lock scroll, close on Escape, move focus in and back out.
  useEffect(() => {
    if (!open) return;
    const lenis = getLenis();
    lenis?.stop();
    document.body.style.overflow = "hidden";
    menuRef.current?.querySelector<HTMLElement>("a")?.focus();
    const toggle = toggleRef.current;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      lenis?.start();
      toggle?.focus();
    };
  }, [open]);

  const toggleMenu = () => {
    setOpenedAt(pathname);
    setOpen((v) => !v);
  };

  return (
    <>
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-transform duration-600 ease-expo ${
        hidden && !open ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      <div
        aria-hidden
        className={`absolute inset-0 border-b bg-night/90 transition-opacity duration-600 ${
          scrolled && !open ? "border-line opacity-100" : "border-transparent opacity-0"
        }`}
      />
      <nav
        aria-label="Primary"
        className="shell relative flex h-[var(--nav-h)] items-center justify-between"
      >
        <Link
          href="/"
          aria-label={`${profile.name}, home`}
          className="group flex items-center gap-3"
        >
          <Logo priority className="h-8 transition-transform duration-600 ease-expo group-hover:-rotate-6 md:h-9" />
          <span className="hidden font-display text-[0.8rem] font-medium uppercase tracking-[0.16em] text-ink sm:block">
            Rachmat Febrian
          </span>
        </Link>

        <div className="hidden lg:block">
          <Availability />
        </div>

        <ul className="hidden items-center gap-9 md:flex">
          {navLinks.map((link, i) => {
            const active = isActive(pathname, link.href);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`group flex items-start gap-1.5 font-display text-[0.82rem] font-medium uppercase tracking-[0.14em] transition-colors duration-300 ${
                    active ? "text-ink" : "text-ink-muted hover:text-ink"
                  }`}
                >
                  <span className="link-draw pb-0.5">{link.label}</span>
                  <sup className={`text-[0.6rem] tabular-nums ${active ? "text-volt" : "text-ink-muted/70"}`}>
                    0{i + 1}
                  </sup>
                </Link>
              </li>
            );
          })}
        </ul>

        <button
          ref={toggleRef}
          type="button"
          onClick={toggleMenu}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="relative z-10 flex h-11 items-center gap-3 font-display text-[0.8rem] font-medium uppercase tracking-[0.16em] text-ink md:hidden"
        >
          {open ? "Close" : "Menu"}
          <span aria-hidden className="relative block h-3 w-6">
            <span
              className={`absolute left-0 top-0 h-px w-full bg-current transition-transform duration-600 ease-expo ${
                open ? "translate-y-1.5 rotate-45" : ""
              }`}
            />
            <span
              className={`absolute bottom-0 left-0 h-px w-full bg-current transition-transform duration-600 ease-expo ${
                open ? "-translate-y-1.5 -rotate-45" : ""
              }`}
            />
          </span>
        </button>
      </nav>
    </header>

      {/* Mobile menu: a sibling of the header, because the header's transform
          would otherwise become the containing block for this fixed layer. */}
      <div
        id="mobile-menu"
        ref={menuRef}
        hidden={!open}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) setOpen(false);
        }}
        className={`fixed inset-0 z-40 flex-col bg-night px-gutter pb-10 pt-[calc(var(--nav-h)+2rem)] md:hidden ${
          open ? "flex" : "hidden"
        }`}
      >
        <ul className="flex flex-1 flex-col justify-center gap-2">
          <li>
            <Link
              href="/"
              aria-current={pathname === "/" ? "page" : undefined}
              className="flex items-baseline gap-4 py-2 font-display text-[3.25rem] font-medium leading-none tracking-[-0.045em] text-ink"
            >
              <span className="label-index">00</span>Home
            </Link>
          </li>
          {navLinks.map((link, i) => (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={isActive(pathname, link.href) ? "page" : undefined}
                className="flex items-baseline gap-4 py-2 font-display text-[3.25rem] font-medium leading-none tracking-[-0.045em] text-ink aria-[current=page]:text-glow"
              >
                <span className="label-index">0{i + 1}</span>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="space-y-5 border-t border-line pt-6">
          <Availability />
          <a href={`mailto:${contact.email}`} className="block break-all font-display text-lg text-ink">
            {contact.email}
          </a>
          <div className="flex gap-6">
            <a href={contact.linkedin} target="_blank" rel="noreferrer" className="label text-ink">
              LinkedIn ↗
            </a>
            <a href={contact.github} target="_blank" rel="noreferrer" className="label text-ink">
              GitHub ↗
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
