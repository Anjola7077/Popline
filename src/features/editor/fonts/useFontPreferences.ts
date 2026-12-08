import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@popline/font-preferences';

type Preferences = {
  favorites: string[];
  recent: string[];
};

const EMPTY: Preferences = {
  favorites: [],
  recent: [],
};

export function useFontPreferences() {
  const [preferences, setPreferences] = useState<Preferences>(EMPTY);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;

    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!active || !raw) return;

        const parsed = JSON.parse(raw);

        if (parsed && typeof parsed === 'object') {
          setPreferences({
            favorites: Array.isArray(parsed.favorites)
              ? parsed.favorites.filter((id: unknown) => typeof id === 'string')
              : [],
            recent: Array.isArray(parsed.recent)
              ? parsed.recent.filter((id: unknown) => typeof id === 'string').slice(0, 12)
              : [],
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoaded(true);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!loaded) return;

    AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(preferences),
    ).catch(() => {});
  }, [preferences, loaded]);

  const toggleFavorite = useCallback((id: string) => {
    setPreferences((current) => ({
      ...current,
      favorites: current.favorites.includes(id)
        ? current.favorites.filter((item) => item !== id)
        : [...current.favorites, id],
    }));
  }, []);

  const recordRecent = useCallback((id: string) => {
    setPreferences((current) => ({
      ...current,
      recent: [
        id,
        ...current.recent.filter((item) => item !== id),
      ].slice(0, 12),
    }));
  }, []);

  return {
    favorites: preferences.favorites,
    recent: preferences.recent,
    toggleFavorite,
    recordRecent,
  };
}
