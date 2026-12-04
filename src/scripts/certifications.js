const initialized = new WeakSet();

export function initCertifications() {
    document.querySelectorAll("[data-certifications]").forEach((root) => {
        if (initialized.has(root)) return;
        initialized.add(root);
        const panels = Array.from(root.querySelectorAll("[data-cert-section]"));

        panels.forEach((panel) => {
            const carousel = panel.querySelector("[data-cert-carousel]");
            const previous = panel.querySelector("[data-cert-previous]");
            const next = panel.querySelector("[data-cert-next]");
            const counter = panel.querySelector("[data-cert-counter]");
            if (!carousel || !previous || !next || !counter) return;
            const pageCount = carousel.querySelectorAll("[data-cert-page]").length;
            let pageIndex = 0;

            function update() {
                if (!carousel.clientWidth) return;
                pageIndex = Math.max(0, Math.min(pageCount - 1, Math.round(carousel.scrollLeft / carousel.clientWidth)));
                previous.disabled = pageIndex === 0;
                next.disabled = pageIndex === pageCount - 1;
                counter.textContent = `${pageIndex + 1} / ${pageCount}`;
            }
            function goToPage(index) {
                const target = Math.max(0, Math.min(pageCount - 1, index));
                const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                carousel.scrollTo({ left: target * carousel.clientWidth, behavior: reduceMotion ? "instant" : "smooth" });
            }
            previous.addEventListener("click", () => goToPage(pageIndex - 1));
            next.addEventListener("click", () => goToPage(pageIndex + 1));
            carousel.addEventListener("scroll", update, { passive: true });

            // Keep the selected page aligned after resizing or revealing a section.
            const observer = new ResizeObserver(() => {
                if (!carousel.clientWidth) return;
                carousel.scrollTo({ left: pageIndex * carousel.clientWidth, behavior: "instant" });
                update();
            });
            observer.observe(carousel);
            update();
        });
    });
}
