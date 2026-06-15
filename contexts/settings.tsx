import { createContext, useContext, useState, type ReactNode } from 'react';

// App-wide UI preferences that aren't about theming.
type SettingsContextValue = {
  // Whether the Done view appears as a tab in the bottom nav (toggled from Settings)
  showDoneTab: boolean;
  setShowDoneTab: (value: boolean) => void;
};

const SettingsContext = createContext<SettingsContextValue>({
  showDoneTab: true,
  setShowDoneTab: () => {},
});

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [showDoneTab, setShowDoneTab] = useState(true);
  return (
    <SettingsContext.Provider value={{ showDoneTab, setShowDoneTab }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
