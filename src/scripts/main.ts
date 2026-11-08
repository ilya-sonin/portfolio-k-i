import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

declare global {
  interface Window {
    __processSteps?: string[][];
  }
}
const menu = document.querySelector<HTMLButtonElement>(".menu-toggle");
const mobileNav = document.querySelector<HTMLElement>("#mobile-nav");
function closeMenu() {
  if (menu && mobileNav) {
    menu.setAttribute("aria-expanded", "false");
    menu.setAttribute("aria-label", "Открыть меню");
    mobileNav.hidden = true;
  }
}
menu?.addEventListener("click", () => {
  if (mobileNav) {
    const open = menu.getAttribute("aria-expanded") !== "true";
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    mobileNav.hidden = !open;
  }
});
mobileNav
  ?.querySelectorAll("a")
  .forEach((link) => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu?.getAttribute("aria-expanded") === "true") {
    const restoreFocus = mobileNav?.contains(document.activeElement);
    closeMenu();
    if (restoreFocus) menu.focus();
  }
});
const wide = window.matchMedia("(min-width:761px)");
wide.addEventListener("change", closeMenu);

const serviceDetails =
  document.querySelectorAll<HTMLDetailsElement>(".service");
serviceDetails.forEach((detail) =>
  detail.addEventListener("toggle", () => {
    if (!detail.open) return;
    serviceDetails.forEach((other) => {
      if (other !== detail) other.open = false;
    });
    const art = document.querySelector<HTMLElement>(".service-art");
    if (art) art.dataset.active = detail.dataset.service;
    const text = document.querySelector<HTMLElement>(".art-code>b");
    const titles: Record<string, string> = {
      web: "Давайте<br>сделаем.",
      ai: "Рутина?<br>Уже сделано.",
      integrations: "Всё<br>связано.",
      legacy: "Снова<br>в строю.",
    };
    if (text)
      text.innerHTML = titles[detail.dataset.service || "web"] || titles.web;
  }),
);

const states = [
  "Знакомимся с задачей",
  "Изучаем ваш бизнес",
  "План и этапы согласованы",
  "Первый концепт готов",
  "Собираем ваш продукт",
  "Проверяем все сценарии",
  "Проект в эфире",
];
const steps = document.querySelectorAll<HTMLButtonElement>(".step");
steps.forEach((button) =>
  button.addEventListener("click", () => {
    const index = Number(button.dataset.step);
    const data = window.__processSteps?.[index];
    if (!data) return;
    steps.forEach((step) => {
      const active = step === button;
      step.classList.toggle("active", active);
      step.setAttribute("aria-pressed", String(active));
    });
    const update = (id: string, text: string) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };
    update("client-message", data[2]);
    update("team-message", data[3]);
    update("result-title", data[0]);
    update("result-state", states[index]);
    update("result-progress", `${index + 1} / 7`);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      gsap.fromTo(
        ".project-result",
        { rotationY: -12, scale: 0.96 },
        {
          rotationY: 0,
          scale: 1,
          duration: 0.5,
          ease: "power3.out",
          overwrite: true,
        },
      );
    document.dispatchEvent(
      new CustomEvent("site:interaction", {
        detail: { event: "process_step", step: index + 1 },
      }),
    );
  }),
);

document
  .querySelectorAll<HTMLButtonElement>(".contact-demo")
  .forEach((button) =>
    button.addEventListener("click", () => {
      const note = document.getElementById("contact-note");
      if (note)
        note.textContent = `${button.dataset.channel}: контакт пока не указан. Это демо сайта — подключим настоящий адрес перед запуском.`;
      document.dispatchEvent(
        new CustomEvent("site:interaction", {
          detail: { event: "contact_click", channel: button.dataset.channel },
        }),
      );
    }),
  );
document
  .querySelectorAll<HTMLAnchorElement>("[data-track]")
  .forEach((link) =>
    link.addEventListener("click", () =>
      document.dispatchEvent(
        new CustomEvent("site:interaction", {
          detail: { event: "project_open", project: link.dataset.track },
        }),
      ),
    ),
  );

gsap.registerPlugin(ScrollTrigger);
const mm = gsap.matchMedia();
mm.add("(prefers-reduced-motion: no-preference)", () => {
  const hero = document.querySelector(".hero");
  if (hero) {
    gsap.from(".hero-name>span:not(.visually-hidden)", {
      y: 65,
      clipPath: "inset(0 0 100% 0)",
      duration: 1.15,
      stagger: 0.12,
      ease: "power4.out",
      clearProps: "clipPath",
    });
    gsap.from(".hero-sculpture", {
      scale: 0.72,
      rotation: -25,
      duration: 1.4,
      ease: "power3.out",
    });
    gsap.from(".hero-sticker", {
      scale: 0.6,
      rotation: 0,
      duration: 0.8,
      delay: 0.3,
      stagger: 0.15,
      ease: "back.out(1.4)",
    });
    gsap.to(".hero-sculpture", {
      yPercent: 34,
      rotation: 30,
      scale: 0.8,
      ease: "none",
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        end: "bottom top",
        scrub: 1,
      },
    });
    gsap.to(".hero-name", {
      yPercent: -18,
      scale: 0.97,
      ease: "none",
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        end: "bottom top",
        scrub: 1,
      },
    });
  }
  if (document.querySelector(".services"))
    gsap.to(".service-amp", {
      rotation: -20,
      y: -35,
      ease: "none",
      scrollTrigger: {
        trigger: ".services",
        start: "top bottom",
        end: "bottom top",
        scrub: 1.2,
      },
    });
  gsap.utils.toArray<HTMLElement>(".project").forEach((project, index) => {
    gsap.fromTo(
      project,
      { y: 60, rotation: index ? 2 : -2 },
      {
        y: -25,
        rotation: 0,
        ease: "none",
        scrollTrigger: {
          trigger: project,
          start: "top bottom",
          end: "bottom top",
          scrub: 1.3,
        },
      },
    );
  });
  gsap.utils.toArray<HTMLElement>(".tech-line").forEach((row, index) => {
    gsap.fromTo(
      row,
      { x: index % 2 ? -70 : 70 },
      {
        x: index % 2 ? 70 : -70,
        ease: "none",
        scrollTrigger: {
          trigger: ".ecosystem",
          start: "top bottom",
          end: "bottom top",
          scrub: 1,
        },
      },
    );
  });
  const fine = window.matchMedia("(hover:hover) and (pointer:fine)");
  const amp = document.querySelector<HTMLElement>("#hero-amp");
  const onMove = (event: PointerEvent) => {
    if (!amp || !fine.matches || !hero) return;
    const rect = hero.getBoundingClientRect();
    gsap.to(amp, {
      rotationY: ((event.clientX - rect.left) / rect.width - 0.5) * 16,
      rotationX: ((event.clientY - rect.top) / rect.height - 0.5) * -10,
      duration: 1,
      ease: "power2.out",
      overwrite: "auto",
    });
  };
  const onLeave = () => {
    if (amp) gsap.to(amp, { rotationX: 0, rotationY: 0, duration: 0.7 });
  };
  hero?.addEventListener("pointermove", onMove as EventListener);
  hero?.addEventListener("pointerleave", onLeave);
  return () => {
    hero?.removeEventListener("pointermove", onMove as EventListener);
    hero?.removeEventListener("pointerleave", onLeave);
  };
});
document.fonts.ready.then(() => ScrollTrigger.refresh());
