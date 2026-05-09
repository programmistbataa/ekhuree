import { createContext, useContext, useMemo, useState } from 'react';

const AppSettingsContext = createContext(null);

const FONT_SCALE = {
  Жижиг: 0.92,
  Дунд: 1,
  Том: 1.14,
};

const LIGHT = {
  primary: '#3DBB6A',
  bg: '#F4FAF6',
  card: '#fff',
  border: '#DFF0E6',
  text: '#1A1A1A',
  sub: '#666',
  divider: '#F0F0F0',
  soft: '#F3FAF6',
  dangerBg: '#FEF0F0',
  dangerBorder: '#FCCACA',
};

const DARK = {
  primary: '#49CF7A',
  bg: '#111713',
  card: '#1B241E',
  border: '#304336',
  text: '#F4FFF7',
  sub: '#B6C6BC',
  divider: '#304336',
  soft: '#223329',
  dangerBg: '#331E1E',
  dangerBorder: '#6B3030',
};

export function AppSettingsProvider({ children }) {
  const [darkMode, setDarkMode] = useState(false);
  const [fontSize, setFontSize] = useState('Дунд');
  const [lang, setLang] = useState('mn');
  const [currentUser, setCurrentUser] = useState(null);
  const [faqOpen, setFaqOpen] = useState(false);

  const value = useMemo(() => ({
    darkMode,
    setDarkMode,
    fontSize,
    setFontSize,
    lang,
    setLang,
    fontScale: FONT_SCALE[fontSize] ?? 1,
    colors: darkMode ? DARK : LIGHT,
    currentUser,
    setCurrentUser,
    faqOpen,
    setFaqOpen,
  }), [darkMode, fontSize, lang, currentUser, faqOpen]);

  return (
    <AppSettingsContext.Provider value={value}>
      {children}
    </AppSettingsContext.Provider>
  );
}

export function useAppSettings() {
  const context = useContext(AppSettingsContext);
  if (!context) {
    throw new Error('useAppSettings must be used inside AppSettingsProvider');
  }
  return context;
}
