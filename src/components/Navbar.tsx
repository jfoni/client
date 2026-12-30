"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Menu,
  X,
  Sun,
  Moon,
  ChevronDown,
  Palette,
  LayoutDashboard,
  LogOut,
  User,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuth();

  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Browse Artworks", href: "/artworks" },
  ];

  const roleDashboardLinks =
    user?.role === "admin"
      ? [{ label: "Admin Panel", href: "/dashboard/admin" }]
      : user?.role === "artist"
      ? [
          { label: "Artist Panel", href: "/dashboard/artist" },
          { label: "Buyer View", href: "/dashboard/user" },
        ]
      : [{ label: "User Panel", href: "/dashboard/user" }];

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border-soft bg-almond/90 backdrop-blur-md dark:border-[#2C2D22] dark:bg-[#161712]/90">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-olive text-almond transition-transform group-hover:scale-105">
            <Palette className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold tracking-tight text-ink dark:text-almond">
            Art<span className="text-olive dark:text-[#A3A68A]">Hub</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors ${
                  isActive
                    ? "text-olive font-semibold border-b-2 border-olive pb-1 dark:text-[#D1D4BA] dark:border-[#D1D4BA]"
                    : "text-muted hover:text-ink dark:text-gray-400 dark:hover:text-almond"
                }`}
              >
                {link.name}
              </Link>
            );
          })}

          {/* Dashboard Dropdown */}
          {user && (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${
                  pathname.startsWith("/dashboard")
                    ? "text-olive font-semibold dark:text-[#D1D4BA]"
                    : "text-ink hover:text-olive dark:text-almond"
                }`}
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    dropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-border-soft bg-surface p-2 shadow-lg dark:border-[#2C2D22] dark:bg-[#1E1F19]">
                  <div className="mb-1 border-b border-border-soft/70 px-3 py-2 dark:border-[#2C2D22]">
                    <p className="truncate text-sm font-semibold text-ink dark:text-almond">
                      {user.name}
                    </p>
                    <p className="text-[11px] uppercase tracking-wider text-muted dark:text-gray-400">
                      {user.role}
                    </p>
                  </div>

                  {roleDashboardLinks.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setDropdownOpen(false)}
                      className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition ${
                        pathname === item.href
                          ? "bg-olive text-almond font-medium"
                          : "text-ink hover:bg-almond dark:text-almond dark:hover:bg-[#2C2D22]"
                      }`}
                    >
                      <User className="h-4 w-4" />
                      {item.label}
                    </Link>
                  ))}

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 transition hover:bg-red-50 dark:hover:bg-red-950/30"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </nav>

        {/* Right Actions: Theme Toggle and Auth */}
        <div className="hidden md:flex items-center gap-3">
          {mounted && (
            <button
              type="button"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label="Toggle Dark Mode"
              className="rounded-lg border border-border-soft bg-surface p-2 text-ink transition hover:border-olive dark:border-[#2C2D22] dark:bg-[#1E1F19] dark:text-almond"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          )}

          {!user ? (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="rounded-lg px-4 py-2 text-sm font-medium text-ink transition hover:bg-surface dark:text-almond dark:hover:bg-[#1E1F19]"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-olive px-4 py-2 text-sm font-medium text-almond transition hover:bg-olive-hover"
              >
                Register
              </Link>
            </div>
          ) : (
            <span className="text-sm font-medium text-muted dark:text-gray-300">
              Hi, {user.name}
            </span>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="flex md:hidden items-center gap-2">
          {mounted && (
            <button
              type="button"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label="Toggle Dark Mode"
              className="rounded-lg border border-border-soft bg-surface p-2 text-ink dark:border-[#2C2D22] dark:bg-[#1E1F19] dark:text-almond"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="rounded-lg p-2 text-ink hover:bg-surface dark:text-almond"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-border-soft bg-almond px-4 py-4 md:hidden dark:border-[#2C2D22] dark:bg-[#161712]">
          <div className="flex flex-col space-y-2">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded-lg px-3 py-2 text-sm font-medium ${
                    isActive
                      ? "bg-olive text-almond"
                      : "text-ink hover:bg-surface dark:text-almond dark:hover:bg-[#1E1F19]"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}

            {user ? (
              <div className="mt-2 space-y-1 border-t border-border-soft pt-3 dark:border-[#2C2D22]">
                <p className="px-3 text-xs font-medium text-muted dark:text-gray-400">
                  Signed in as {user.name} ({user.role})
                </p>
                {roleDashboardLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block rounded-lg px-3 py-2 text-sm font-medium ${
                      pathname === item.href
                        ? "bg-olive text-almond"
                        : "text-ink hover:bg-surface dark:text-almond dark:hover:bg-[#1E1F19]"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="mt-2 flex flex-col gap-2 border-t border-border-soft pt-3 dark:border-[#2C2D22]">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg border border-border-soft bg-surface px-4 py-2 text-center text-sm font-medium text-ink dark:border-[#2C2D22] dark:bg-[#1E1F19] dark:text-almond"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg bg-olive px-4 py-2 text-center text-sm font-medium text-almond hover:bg-olive-hover"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
