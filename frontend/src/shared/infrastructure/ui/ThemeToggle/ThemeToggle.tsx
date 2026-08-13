import { useState, useEffect } from 'react';
import { Moon, Sun } from 'lucide-react';
import styles from './ThemeToggle.module.css';

type Theme = 'light' | 'dark';

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(getStoredTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    applyTheme(getStoredTheme());
  }, []);

  function toggleTheme(): void {
    setTheme((current) => (current === 'light' ? 'dark' : 'light'));
  }

  const isLight = theme === 'light';

  const ariaLabel = isLight ? 'Activar modo oscuro' : 'Activar modo claro';
  const buttonTitle = isLight ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro';

  return (
    <button className={styles.themeToggle} onClick={toggleTheme} aria-label={ariaLabel} title={buttonTitle}>
      {isLight ? <Moon className={styles.icon} /> : <Sun className={styles.icon} />}
    </button>
  );
}

function getStoredTheme(): Theme {
  const stored = localStorage.getItem('theme');
  if (stored === 'light' || stored === 'dark') {
    return stored;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
}
