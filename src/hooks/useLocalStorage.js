import { useState, useEffect } from "react";
import { getItem, setItem } from "../services/storageService.js";

/**
 * Custom React hook for synchronizing state with browser localStorage
 * @param {string} key 
 * @param {any} initialValue 
 * @returns {[any, Function]}
 */
export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    return getItem(key, initialValue);
  });

  useEffect(() => {
    setItem(key, storedValue);
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}

