import React, { useEffect, useState, createContext, useContext } from 'react';
type ThemeType = 'light' | 'dark' | 'system';
type FontSizeType = 'small' | 'medium' | 'large';
interface ThemeContextType {
  theme: ThemeType;
  fontSize: FontSizeType;
  compactMode: boolean;
  showHelp: boolean;
  setTheme: (theme: ThemeType) => void;
  setFontSize: (size: FontSizeType) => void;
  setCompactMode: (compact: boolean) => void;
  setShowHelp: (show: boolean) => void;
  applyTheme: (theme?: ThemeType) => void;
}
const ThemeContext = createContext<ThemeContextType>({
  theme: 'light',
  fontSize: 'medium',
  compactMode: false,
  showHelp: true,
  setTheme: () => {},
  setFontSize: () => {},
  setCompactMode: () => {},
  setShowHelp: () => {},
  applyTheme: () => {}
});
export const useTheme = () => useContext(ThemeContext);
export const ThemeProvider: React.FC<{
  children: React.ReactNode;
}> = ({
  children
}) => {
  const [theme, setThemeState] = useState<ThemeType>(() => {
    const savedTheme = localStorage.getItem('theme');
    return savedTheme as ThemeType || 'light';
  });
  const [fontSize, setFontSizeState] = useState<FontSizeType>(() => {
    const savedFontSize = localStorage.getItem('fontSize');
    return savedFontSize as FontSizeType || 'medium';
  });
  const [compactMode, setCompactModeState] = useState<boolean>(() => {
    const savedCompactMode = localStorage.getItem('compactMode');
    return savedCompactMode ? JSON.parse(savedCompactMode) : false;
  });
  const [showHelp, setShowHelpState] = useState<boolean>(() => {
    const savedShowHelp = localStorage.getItem('showHelp');
    return savedShowHelp ? JSON.parse(savedShowHelp) : true;
  });
  const setTheme = (newTheme: ThemeType) => {
    setThemeState(newTheme);
    localStorage.setItem('theme', newTheme);
  };
  const setFontSize = (newSize: FontSizeType) => {
    setFontSizeState(newSize);
    localStorage.setItem('fontSize', newSize);
  };
  const setCompactMode = (compact: boolean) => {
    setCompactModeState(compact);
    localStorage.setItem('compactMode', JSON.stringify(compact));
  };
  const setShowHelp = (show: boolean) => {
    setShowHelpState(show);
    localStorage.setItem('showHelp', JSON.stringify(show));
  };
  const applyTheme = (themeToApply?: ThemeType) => {
    const currentTheme = themeToApply || theme;
    // Remove existing theme classes
    document.documentElement.classList.remove('light-theme', 'dark-theme');
    if (currentTheme === 'system') {
      // Check system preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.classList.add(prefersDark ? 'dark-theme' : 'light-theme');
      // Apply dark mode styles if system prefers dark
      if (prefersDark) {
        applyDarkThemeStyles();
      } else {
        applyLightThemeStyles();
      }
    } else if (currentTheme === 'dark') {
      document.documentElement.classList.add('dark-theme');
      applyDarkThemeStyles();
    } else {
      document.documentElement.classList.add('light-theme');
      applyLightThemeStyles();
    }
    // Apply font size
    document.documentElement.style.fontSize = fontSize === 'small' ? '14px' : fontSize === 'large' ? '18px' : '16px';
  };
  const applyDarkThemeStyles = () => {
    document.documentElement.style.setProperty('--bg-color', '#1a1a1a');
    document.documentElement.style.setProperty('--text-color', '#ffffff');
    document.documentElement.style.setProperty('--border-color', '#444444');
    document.documentElement.style.setProperty('--header-bg', '#222222');
    document.documentElement.style.setProperty('--sidebar-bg', '#2a2a2a');
    document.documentElement.style.setProperty('--card-bg', '#2d2d2d');
    document.documentElement.style.setProperty('--hover-bg', '#3a3a3a');
    document.documentElement.style.setProperty('--muted-text', '#a0a0a0');
    // Apply dark mode to body and common elements
    document.body.style.backgroundColor = '#1a1a1a';
    document.body.style.color = '#ffffff';
    // Find and update all white background elements
    const whiteElements = document.querySelectorAll('.bg-white, [class*="bg-gray-50"]');
    whiteElements.forEach(element => {
      ;
      (element as HTMLElement).style.backgroundColor = '#2d2d2d';
      // If text is dark, make it light
      if ((element as HTMLElement).classList.contains('text-gray-800') || (element as HTMLElement).classList.contains('text-gray-900')) {
        ;
        (element as HTMLElement).style.color = '#e0e0e0';
      }
    });
    // Update borders
    const borderElements = document.querySelectorAll('[class*="border-gray-"]');
    borderElements.forEach(element => {
      ;
      (element as HTMLElement).style.borderColor = '#444444';
    });
    // Update text colors
    const darkTextElements = document.querySelectorAll('[class*="text-gray-800"], [class*="text-gray-900"]');
    darkTextElements.forEach(element => {
      ;
      (element as HTMLElement).style.color = '#e0e0e0';
    });
    const mediumTextElements = document.querySelectorAll('[class*="text-gray-600"], [class*="text-gray-700"]');
    mediumTextElements.forEach(element => {
      ;
      (element as HTMLElement).style.color = '#c0c0c0';
    });
    const lightTextElements = document.querySelectorAll('[class*="text-gray-400"], [class*="text-gray-500"]');
    lightTextElements.forEach(element => {
      ;
      (element as HTMLElement).style.color = '#a0a0a0';
    });
    // Update inputs and form elements
    const inputElements = document.querySelectorAll('input, select, textarea');
    inputElements.forEach(element => {
      if (!(element as HTMLElement).classList.contains('bg-transparent')) {
        ;
        (element as HTMLElement).style.backgroundColor = '#333333';
        (element as HTMLElement).style.borderColor = '#555555';
        (element as HTMLElement).style.color = '#e0e0e0';
      }
    });
  };
  const applyLightThemeStyles = () => {
    document.documentElement.style.setProperty('--bg-color', '#ffffff');
    document.documentElement.style.setProperty('--text-color', '#1a1a1a');
    document.documentElement.style.setProperty('--border-color', '#e5e7eb');
    document.documentElement.style.setProperty('--header-bg', '#ffffff');
    document.documentElement.style.setProperty('--sidebar-bg', '#f9fafb');
    document.documentElement.style.setProperty('--card-bg', '#ffffff');
    document.documentElement.style.setProperty('--hover-bg', '#f3f4f6');
    document.documentElement.style.setProperty('--muted-text', '#6b7280');
    // Reset body and common elements
    document.body.style.backgroundColor = '';
    document.body.style.color = '';
    // Reset all elements that may have been modified
    const allElements = document.querySelectorAll('*');
    allElements.forEach(element => {
      if ((element as HTMLElement).style) {
        if ((element as HTMLElement).getAttribute('data-original-bg') === null) {
          ;
          (element as HTMLElement).style.backgroundColor = '';
        }
        if ((element as HTMLElement).getAttribute('data-original-color') === null) {
          ;
          (element as HTMLElement).style.color = '';
        }
        ;
        (element as HTMLElement).style.borderColor = '';
      }
    });
  };
  // Apply theme on mount and when theme changes
  useEffect(() => {
    applyTheme();
    // Listen for system theme changes if using system theme
    if (theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = () => applyTheme('system');
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, [theme, fontSize]);
  return <ThemeContext.Provider value={{
    theme,
    fontSize,
    compactMode,
    showHelp,
    setTheme,
    setFontSize,
    setCompactMode,
    setShowHelp,
    applyTheme
  }}>
      {children}
    </ThemeContext.Provider>;
};