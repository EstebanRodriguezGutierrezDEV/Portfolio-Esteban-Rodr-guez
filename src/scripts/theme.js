export function initTheme() {
    const theme = (() => {
        try {
            if (localStorage.getItem('theme')) return localStorage.getItem('theme');
        } catch { /* Storage may be disabled by the browser. */ }
        return 'light';
    })();

    if (theme === 'light') {
        document.documentElement.classList.remove('dark');
    } else {
        document.documentElement.classList.add('dark');
    }

    try { localStorage.setItem('theme', theme); } catch { /* Keep the current theme. */ }
}

export function toggleTheme() {
    const element = document.documentElement;
    element.classList.toggle("dark");

    const isDark = element.classList.contains("dark");
    try { localStorage.setItem("theme", isDark ? "dark" : "light"); } catch { /* Keep the current theme. */ }
}
