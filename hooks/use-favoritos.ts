"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "autoxpress:favoritos";
const CHANGE_EVENT = "autoxpress:favoritos-changed";

function readFavoritos(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

export function useFavoritos() {
  const [favoritos, setFavoritos] = useState<string[]>([]);
  const [hidratado, setHidratado] = useState(false);

  useEffect(() => {
    setFavoritos(readFavoritos());
    setHidratado(true);

    const onSync = () => {
      setFavoritos(readFavoritos());
    };

    window.addEventListener(CHANGE_EVENT, onSync);
    window.addEventListener("storage", onSync);
    return () => {
      window.removeEventListener(CHANGE_EVENT, onSync);
      window.removeEventListener("storage", onSync);
    };
  }, []);

  const toggleFavorito = useCallback((autoId: string) => {
    const actuales = readFavoritos();
    const existe = actuales.includes(autoId);
    const siguientes = existe
      ? actuales.filter((id) => id !== autoId)
      : [...actuales, autoId];

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(siguientes));
      window.dispatchEvent(new Event(CHANGE_EVENT));
    } catch {
      // Ignorar errores de cuota del navegador
    }
    setFavoritos(siguientes);
  }, []);

  const esFavorito = useCallback(
    (autoId: string) => favoritos.includes(autoId),
    [favoritos],
  );

  return { favoritos, hidratado, esFavorito, toggleFavorito };
}
