import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { fetchStoreSettings } from "../services/dataService";
import { INITIAL_SETTINGS } from "../services/seedData";
import type { StoreSettingsDTO } from "../types";

interface StoreContextValue {
  settings: StoreSettingsDTO;
  refreshSettings: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue>({
  settings: INITIAL_SETTINGS,
  refreshSettings: async () => {},
});

export function StoreProvider({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const [settings, setSettings] = useState<StoreSettingsDTO>(INITIAL_SETTINGS);

  const refreshSettings = useCallback(async (): Promise<void> => {
    try {
      const data = await fetchStoreSettings();
      setSettings(data);
    } catch {
      // Conserver les paramètres par défaut en cas d'indisponibilité réseau
    }
  }, []);

  useEffect(() => {
    void refreshSettings();
  }, [refreshSettings]);

  return (
    <StoreContext.Provider value={{ settings, refreshSettings }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStoreSettings(): StoreContextValue {
  return useContext(StoreContext);
}
