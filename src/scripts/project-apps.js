import { translations } from "./language.js";

const initializedRows = new WeakSet();

export function initProjectApps() {
    const row = document.querySelector("[data-project-apps]");
    if (!row || initializedRows.has(row)) return;
    initializedRows.add(row);

    const scroller = row.parentElement;
    const status = document.getElementById("project-apps-status");
    let drag = null;
    let suppressClick = false;
    let lastMoved = null;
    const apps = () => Array.from(row.querySelectorAll("[data-app-id]"));

    function announce(item) {
        if (item) lastMoved = item;
        if (!status || !lastMoved) return;
        const dictionary = translations[document.documentElement.lang] || translations.es;
        status.textContent = dictionary["projects.apps.moved"]
            .replace("{app}", lastMoved.title)
            .replace("{position}", String(apps().indexOf(lastMoved) + 1))
            .replace("{total}", String(apps().length));
    }

    function finish(cancelled = false) {
        if (!drag) return;
        const { item, moved, originalOrder, pointerId } = drag;
        drag = null;
        item.classList.remove("is-dragging");
        item.style.transform = "";
        if (item.hasPointerCapture(pointerId)) item.releasePointerCapture(pointerId);
        if (cancelled) originalOrder.forEach(app => row.appendChild(app));
        if (moved) {
            suppressClick = true;
            item.focus({ preventScroll: true });
            if (!cancelled) announce(item);
        }
    }

    row.addEventListener("pointerdown", (event) => {
        if (event.button !== 0 || event.isPrimary === false || drag) return;
        const item = event.target.closest("[data-app-id]");
        if (!item || !row.contains(item)) return;
        suppressClick = false;
        const rect = item.getBoundingClientRect();
        drag = {
            item, pointerId: event.pointerId,
            startX: event.clientX, startY: event.clientY,
            grabX: (event.clientX - rect.left) / (rect.width / item.offsetWidth || 1),
            moved: false, originalOrder: apps(),
        };
        item.setPointerCapture(event.pointerId);
    });

    document.addEventListener("pointermove", (event) => {
        if (!drag || event.pointerId !== drag.pointerId) return;
        if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 8) return;
        drag.moved = true;
        event.preventDefault();
        const item = drag.item;
        item.classList.add("is-dragging");
        item.style.transform = "";

        const scrollRect = scroller.getBoundingClientRect();
        if (event.clientX < scrollRect.left + 24) scroller.scrollLeft -= 16;
        else if (event.clientX > scrollRect.right - 24) scroller.scrollLeft += 16;

        const next = apps().filter(app => app !== item).find((app) => {
            const rect = app.getBoundingClientRect();
            return event.clientX < rect.left + rect.width / 2;
        }) || null;
        if (item.nextElementSibling !== next) {
            row.insertBefore(item, next);
            // Moving a node can release its pointer capture in some browsers.
            item.setPointerCapture(event.pointerId);
        }
        const rect = item.getBoundingClientRect();
        const scale = rect.width / item.offsetWidth || 1;
        const rowRect = row.getBoundingClientRect();
        const desiredLeft = Math.min(Math.max(event.clientX - drag.grabX * scale, rowRect.left), rowRect.right - rect.width);
        item.style.transform = `translateX(${(desiredLeft - rect.left) / scale}px)`;
    }, { passive: false });

    document.addEventListener("pointerup", (event) => {
        if (drag?.pointerId === event.pointerId) finish();
    });
    document.addEventListener("pointercancel", (event) => {
        if (drag?.pointerId === event.pointerId) finish(true);
    });
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && drag) {
            event.preventDefault();
            finish(true);
        }
    });
    window.addEventListener("blur", () => finish(true));
    document.addEventListener("visibilitychange", () => {
        if (document.hidden) finish(true);
    });

    row.addEventListener("click", (event) => {
        const item = event.target.closest("[data-app-id]");
        if (!item || !row.contains(item)) return;
        if (suppressClick && event.detail !== 0) {
            event.preventDefault();
            event.stopImmediatePropagation();
            suppressClick = false;
            return;
        }
        window.showView?.(item.dataset.appId);
    });

    row.addEventListener("keydown", (event) => {
        if (!event.altKey || !["ArrowLeft", "ArrowRight"].includes(event.key) || drag) return;
        const item = event.target.closest("[data-app-id]");
        const ordered = apps();
        const index = ordered.indexOf(item);
        if (index < 0) return;
        event.preventDefault();
        const nextIndex = index + (event.key === "ArrowLeft" ? -1 : 1);
        if (nextIndex < 0 || nextIndex >= ordered.length) return;
        row.insertBefore(item, nextIndex < index ? ordered[nextIndex] : ordered[nextIndex].nextElementSibling);
        item.focus({ preventScroll: true });
        item.scrollIntoView({ block: "nearest", inline: "nearest" });
        announce(item);
    });
    row.addEventListener("dragstart", event => event.preventDefault());
    document.addEventListener("portfolio:language-change", () => announce());
}
