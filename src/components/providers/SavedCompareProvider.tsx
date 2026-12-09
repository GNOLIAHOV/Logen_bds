"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { toast } from "sonner";

const SAVED_KEY = "logen_saved_listings_v1";
const COMPARE_KEY = "logen_compare_listings_v1";
const MAX_SAVED = 30;
const MAX_COMPARE = 3;

interface SavedCompareContextValue {
  savedSlugs: string[];
  compareSlugs: string[];
  hydrated: boolean;
  isSaved: (slug: string) => boolean;
  isComparing: (slug: string) => boolean;
  toggleSaved: (slug: string, title?: string) => void;
  toggleCompare: (slug: string, title?: string) => void;
  removeSaved: (slug: string) => void;
  removeCompare: (slug: string) => void;
  clearCompare: () => void;
  pruneMissingSlugs: (validSlugs: string[]) => void;
}

const SavedCompareContext = createContext<SavedCompareContextValue | null>(null);

function readSlugList(key: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function SavedCompareProvider({ children }: { children: React.ReactNode }) {
  const [savedSlugs, setSavedSlugs] = useState<string[]>([]);
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setSavedSlugs(readSlugList(SAVED_KEY));
    setCompareSlugs(readSlugList(COMPARE_KEY));
    setHydrated(true);

    const onStorage = (e: StorageEvent) => {
      if (e.key === SAVED_KEY) {
        setSavedSlugs(readSlugList(SAVED_KEY));
      } else if (e.key === COMPARE_KEY) {
        setCompareSlugs(readSlugList(COMPARE_KEY));
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const persistSaved = useCallback((next: string[]) => {
    setSavedSlugs(next);
    try {
      window.localStorage.setItem(SAVED_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }
  }, []);

  const persistCompare = useCallback((next: string[]) => {
    setCompareSlugs(next);
    try {
      window.localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  }, []);

  const toggleSaved = useCallback(
    (slug: string, title?: string) => {
      const exists = savedSlugs.includes(slug);
      if (exists) {
        persistSaved(savedSlugs.filter((s) => s !== slug));
        toast.info(title ? `Đã bỏ lưu "${title}"` : "Đã bỏ khỏi danh sách yêu thích");
        return;
      }
      const next = [slug, ...savedSlugs].slice(0, MAX_SAVED);
      persistSaved(next);
      toast.success(title ? `Đã lưu "${title}"` : "Đã lưu bất động sản yêu thích");
    },
    [savedSlugs, persistSaved],
  );

  const toggleCompare = useCallback(
    (slug: string, title?: string) => {
      const exists = compareSlugs.includes(slug);
      if (exists) {
        persistCompare(compareSlugs.filter((s) => s !== slug));
        toast.info(title ? `Đã bỏ "${title}" khỏi bảng so sánh` : "Đã bỏ khỏi so sánh");
        return;
      }
      if (compareSlugs.length >= MAX_COMPARE) {
        toast.warning("Chỉ so sánh cùng lúc tối đa 3 bất động sản. Hãy bỏ bớt 1 căn trước.");
        return;
      }
      persistCompare([...compareSlugs, slug]);
      toast.success(title ? `Đã thêm "${title}" vào so sánh` : "Đã thêm vào danh sách so sánh");
    },
    [compareSlugs, persistCompare],
  );

  const removeSaved = useCallback(
    (slug: string) => {
      persistSaved(savedSlugs.filter((s) => s !== slug));
    },
    [savedSlugs, persistSaved],
  );

  const removeCompare = useCallback(
    (slug: string) => {
      persistCompare(compareSlugs.filter((s) => s !== slug));
    },
    [compareSlugs, persistCompare],
  );

  const clearCompare = useCallback(() => {
    persistCompare([]);
  }, [persistCompare]);

  const pruneMissingSlugs = useCallback(
    (validSlugs: string[]) => {
      const validSet = new Set(validSlugs);
      const nextSaved = savedSlugs.filter((s) => validSet.has(s));
      const nextCompare = compareSlugs.filter((s) => validSet.has(s));
      if (nextSaved.length !== savedSlugs.length) {
        persistSaved(nextSaved);
      }
      if (nextCompare.length !== compareSlugs.length) {
        persistCompare(nextCompare);
      }
    },
    [savedSlugs, compareSlugs, persistSaved, persistCompare],
  );

  return (
    <SavedCompareContext.Provider
      value={{
        savedSlugs,
        compareSlugs,
        hydrated,
        isSaved: (slug) => savedSlugs.includes(slug),
        isComparing: (slug) => compareSlugs.includes(slug),
        toggleSaved,
        toggleCompare,
        removeSaved,
        removeCompare,
        clearCompare,
        pruneMissingSlugs,
      }}
    >
      {children}
    </SavedCompareContext.Provider>
  );
}

export function useSavedCompare() {
  const ctx = useContext(SavedCompareContext);
  if (!ctx) {
    throw new Error("useSavedCompare must be used inside SavedCompareProvider");
  }
  return ctx;
}
