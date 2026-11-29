import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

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

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// Keep the original content for sizing and accessibility; the two faces are visual only.
document.querySelectorAll<HTMLElement>(
  ".button, .menu-toggle",
).forEach((control, index) => {
  const label = document.createElement("span");
  label.className = "roll-label";
  label.append(...control.childNodes);
  control.append(label);
  for (const side of ["front", "back"]) {
    const face = document.createElement("span");
    face.className = `roll-face roll-${side}`;
    face.setAttribute("aria-hidden", "true");
    const content = document.createElement("span");
    content.className = "roll-content";
    for (const child of label.childNodes) content.append(child.cloneNode(true));
    face.append(content);
    control.append(face);
  }
  control.style.setProperty("--roll-accent", ["var(--yellow)", "var(--mint)", "var(--lavender)"][index % 3]);
  control.classList.add("roll-control");
});
const wordmark = document.querySelector<HTMLButtonElement>(".hero-wordmark");
const PHOTO_DELAY = 1300;
let photoTimer: number | undefined;
function clearPhotoTimer() {
  window.clearTimeout(photoTimer);
  wordmark?.classList.remove("is-photographed");
}
function schedulePhotos() {
  clearPhotoTimer();
  photoTimer = window.setTimeout(
    () => wordmark?.classList.add("is-photographed"),
    PHOTO_DELAY,
  );
}
function revealNames(reveal: boolean) {
  wordmark?.classList.toggle("is-revealed", reveal);
  wordmark?.setAttribute("aria-pressed", String(reveal));
  wordmark?.setAttribute(
    "aria-label",
    reveal ? "Катя и Илья — свернуть имена" : "К&И — раскрыть имена команды",
  );
  if (reveal) schedulePhotos();
  else clearPhotoTimer();
}
wordmark?.addEventListener("click", () =>
  revealNames(wordmark.getAttribute("aria-pressed") !== "true"),
);
wordmark?.addEventListener("focus", () => {
  if (wordmark.matches(":focus-visible")) revealNames(true);
});
wordmark?.addEventListener("blur", () => revealNames(false));
wordmark?.addEventListener("keydown", (event) => {
  if (event.key === "Escape") revealNames(false);
});
// Hover reveals the names through CSS, so the photo swap needs its own timer.
wordmark?.addEventListener("pointerenter", (event) => {
  if (event.pointerType !== "mouse") return;
  if (wordmark.getAttribute("aria-pressed") === "true") return;
  schedulePhotos();
});
wordmark?.addEventListener("pointerleave", (event) => {
  if (event.pointerType !== "mouse") return;
  if (wordmark.getAttribute("aria-pressed") !== "true") clearPhotoTimer();
});

const workStage = document.querySelector<HTMLElement>("[data-work]");
if (workStage) {
  const slides = Array.from(workStage.querySelectorAll<HTMLElement>(".work-slide"));
  const captions = Array.from(
    workStage.querySelectorAll<HTMLElement>(".work-caption"),
  );
  const tabs = Array.from(workStage.querySelectorAll<HTMLAnchorElement>(".work-tab"));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const AUTOPLAY = 5000;
  const HOVER_NUDGE = 1200;
  let index = 0;
  let timer: number | undefined;
  let swapTimer: number | undefined;
  let inView = false;

  const show = (next: number) => {
    const total = slides.length;
    const target = ((next % total) + total) % total;
    if (target === index || total < 2) return;
    const previous = index;
    const direction = target > previous ? 1 : -1;
    index = target;
    slides.forEach((slide, i) => {
      const leaving = i === previous;
      slide.classList.toggle("is-leaving", leaving);
      slide.classList.toggle("back", leaving && direction < 0);
      slide.dataset.depth = String(
        leaving ? 0 : Math.min((i - index + total) % total, 3),
      );
      slide.inert = i !== index;
      slide.setAttribute("aria-hidden", i === index ? "false" : "true");
    });
    captions.forEach((caption, i) => {
      caption.classList.toggle("is-active", i === index);
      caption.inert = i !== index;
    });
    tabs.forEach((tab, i) => {
      tab.classList.toggle("is-active", i === index);
      tab.setAttribute("aria-current", i === index ? "true" : "false");
    });
    // Park the leaving card at the back once it has flown out of sight.
    window.clearTimeout(swapTimer);
    swapTimer = window.setTimeout(() => {
      slides[previous].classList.remove("is-leaving", "back");
      slides[previous].dataset.depth = String(
        Math.min((previous - index + total) % total, 3),
      );
    }, 750);
  };

  const schedule = (delay = AUTOPLAY) => {
    window.clearTimeout(timer);
    if (reducedMotion.matches || !inView || document.hidden || slides.length < 2)
      return;
    timer = window.setTimeout(() => {
      show(index + 1);
      schedule();
    }, delay);
  };

  workStage.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") schedule(HOVER_NUDGE);
  });
  workStage.addEventListener("pointerleave", () => schedule());
  workStage.addEventListener("focusin", () => window.clearTimeout(timer));
  workStage.addEventListener("focusout", () => schedule());
  tabs.forEach((tab) =>
    tab.addEventListener("click", (event) => {
      event.preventDefault();
      show(Number(tab.dataset.goto || 0));
      schedule(8000);
    }),
  );
  new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting;
      schedule(inView ? 2600 : 0);
    },
    { threshold: 0.3 },
  ).observe(workStage);
  document.addEventListener("visibilitychange", () => schedule(600));
  reducedMotion.addEventListener("change", () => schedule(600));
  schedule();
}


const swaps = new WeakMap<HTMLElement, gsap.core.Timeline>();
function swapScene(
  root: HTMLElement | null,
  selector: string,
  update: () => void,
) {
  if (!root) {
    update();
    return;
  }
  const elements = root.querySelectorAll(selector);
  swaps.get(root)?.kill();
  gsap.set(elements, { clearProps: "opacity,visibility,transform" });
  if (reducedMotion.matches) {
    update();
    return;
  }
  const timeline = gsap
    .timeline()
    .to(elements, { opacity: 0, y: -8, duration: 0.14, ease: "power2.in" })
    .call(update)
    .fromTo(
      elements,
      { opacity: 0, y: 12 },
      {
        opacity: 1,
        y: 0,
        duration: 0.34,
        stagger: 0.04,
        ease: "power3.out",
        clearProps: "opacity,transform",
      },
    );
  swaps.set(root, timeline);
}

const serviceDetails = Array.from(
  document.querySelectorAll<HTMLDetailsElement>(".service"),
);
const serviceList = document.querySelector<HTMLElement>(".service-list");
let selectedService: HTMLDetailsElement | null =
  serviceDetails.find((detail) => detail.open) || null;
function updateServiceArt(detail: HTMLDetailsElement) {
  const type = detail.dataset.service || "web";
  const art = document.querySelector<HTMLElement>(".service-art");
  const titles: Record<string, string> = {
    web: "Давайте\nсделаем.",
    ai: "Рутина?\nУже нет.",
    integrations: "Всё\nсвязано.",
    legacy: "Снова\nв строю.",
  };
  swapScene(art, ".art-code>b", () => {
    if (art) art.dataset.active = type;
    const text = art?.querySelector(".art-code>b");
    if (text) text.textContent = titles[type];
  });
}
function measureServices() {
  if (!serviceList) return;
  if (!wide.matches && !selectedService && serviceDetails.length) {
    selectedService = serviceDetails[0];
    updateServiceArt(selectedService);
  }
  let headings = 0,
    largest = 0;
  serviceDetails.forEach((detail) => {
    gsap.killTweensOf(detail);
    gsap.set(detail, { clearProps: "height" });
    detail.open = true;
    headings +=
      detail.querySelector("summary")!.getBoundingClientRect().height + 1;
    largest = Math.max(
      largest,
      detail.querySelector<HTMLElement>(".service-copy")!.offsetHeight,
    );
  });
  serviceList.style.minHeight = `${Math.ceil(headings + largest + 2)}px`;
  serviceDetails.forEach((detail) => {
    detail.open = detail === selectedService;
    detail
      .querySelector("summary")
      ?.setAttribute("aria-expanded", String(detail.open));
    detail
      .querySelector("summary")
      ?.setAttribute("aria-disabled", String(!wide.matches && detail.open));
  });
}
serviceDetails.forEach((detail) => {
  const summary = detail.querySelector("summary")!;
  summary.addEventListener("click", (event) => {
    event.preventDefault();
    if (!wide.matches && selectedService === detail) return;
    selectedService =
      selectedService === detail && wide.matches ? null : detail;
    serviceDetails.forEach((item) => {
      const open = item === selectedService;
      item
        .querySelector("summary")
        ?.setAttribute("aria-expanded", String(open));
      item
        .querySelector("summary")
        ?.setAttribute("aria-disabled", String(!wide.matches && open));
      const from = item.getBoundingClientRect().height;
      gsap.killTweensOf(item);
      if (reducedMotion.matches) {
        item.open = open;
        gsap.set(item, { clearProps: "height" });
        return;
      }
      if (!item.open && !open) return;
      item.open = true;
      const target =
        item.querySelector("summary")!.getBoundingClientRect().height +
        1 +
        (open
          ? item.querySelector<HTMLElement>(".service-copy")!.offsetHeight
          : 0);
      gsap.fromTo(
        item,
        { height: from },
        {
          height: target,
          duration: 0.4,
          ease: "power3.inOut",
          overwrite: true,
          onComplete: () => {
            item.open = open;
            gsap.set(item, { clearProps: "height" });
          },
        },
      );
    });
    if (!selectedService) return;
    updateServiceArt(selectedService);
  });
});

const states = [
  "Знакомимся с задачей",
  "Изучаем ваш бизнес",
  "План и этапы согласованы",
  "Первый концепт готов",
  "Собираем ваш продукт",
  "Проверяем все сценарии",
  "Проект в эфире",
];
const steps = Array.from(document.querySelectorAll<HTMLButtonElement>(".step"));
const stepList = document.querySelector<HTMLElement>(".process-steps");
stepList?.classList.add("is-enhanced");
steps.forEach((step) =>
  step
    .querySelector(".step-description")
    ?.setAttribute("aria-hidden", String(!step.classList.contains("active"))),
);
function measureSteps() {
  if (!stepList) return;
  const active = steps.find((step) => step.classList.contains("active"));
  let collapsed = 0,
    largest = 0;
  steps.forEach((step) => {
    const description = step.querySelector<HTMLElement>(".step-description")!;
    gsap.killTweensOf(description);
    gsap.set(description, { clearProps: "height,opacity,marginTop" });
    step.classList.remove("active");
    collapsed += step.getBoundingClientRect().height;
    largest = Math.max(largest, description.scrollHeight);
  });
  active?.classList.add("active");
  stepList.style.minHeight = `${Math.ceil(collapsed + largest + 16)}px`;
}
steps.forEach((button) =>
  button.addEventListener("click", () => {
    const index = Number(button.dataset.step),
      data = window.__processSteps?.[index];
    if (!data || button.classList.contains("active")) return;
    const heights = steps.map(
      (step) =>
        step
          .querySelector<HTMLElement>(".step-description")!
          .getBoundingClientRect().height,
    );
    steps.forEach((step, i) => {
      const active = step === button,
        description = step.querySelector<HTMLElement>(".step-description")!;
      step.classList.toggle("active", active);
      step.setAttribute("aria-pressed", String(active));
      description.setAttribute("aria-hidden", String(!active));
      if (reducedMotion.matches) {
        gsap.killTweensOf(description);
        gsap.set(description, { clearProps: "height,opacity,marginTop" });
        return;
      }
      gsap.fromTo(
        description,
        { height: heights[i], marginTop: heights[i] > 0 ? 12 : 0 },
        {
          height: active ? description.scrollHeight : 0,
          marginTop: active ? 12 : 0,
          opacity: active ? 1 : 0,
          duration: 0.4,
          ease: "power3.inOut",
          overwrite: true,
          onComplete: () => {
            gsap.set(description, { clearProps: "height,opacity,marginTop" });
          },
        },
      );
    });
    swapScene(
      document.querySelector<HTMLElement>(".process-visual"),
      ".chat-person,.chat-team,.project-result",
      () => {
        const update = (id: string, text: string) => {
          const element = document.getElementById(id);
          if (element) element.textContent = text;
        };
        update("client-message", data[2]);
        update("team-message", data[3]);
        update("result-title", data[0]);
        update("result-state", states[index]);
        update("result-progress", `${index + 1} / 7`);
      },
    );
    document.dispatchEvent(
      new CustomEvent("site:interaction", {
        detail: { event: "process_step", step: index + 1 },
      }),
    );
  }),
);
let layoutWidth = 0;
const observer = new ResizeObserver((entries) => {
  const width = entries[0]?.contentRect.width || 0;
  if (Math.abs(layoutWidth - width) < 1) return;
  layoutWidth = width;
  measureServices();
  measureSteps();
  ScrollTrigger.refresh();
});
document.fonts.ready.then(() => {
  measureServices();
  measureSteps();
  const main = document.querySelector("main");
  if (main) observer.observe(main);
  ScrollTrigger.refresh();
});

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
document.querySelectorAll<HTMLAnchorElement>("[data-track]").forEach((link) =>
  link.addEventListener("click", () =>
    document.dispatchEvent(
      new CustomEvent("site:interaction", {
        detail: { event: "project_open", project: link.dataset.track },
      }),
    ),
  ),
);

gsap.registerPlugin(ScrollTrigger, SplitText);
let smoothScroll: Lenis | undefined;
const scrollMotion = gsap.matchMedia();
scrollMotion.add("(min-width:761px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion: no-preference)", () => {
  const lenis = new Lenis({
    lerp: 0.1,
    anchors: true,
    syncTouch: false,
    prevent: (node) => Boolean(node.closest(".case-dialog, #mobile-nav")),
  });
  smoothScroll = lenis;
  if (document.querySelector(".case-dialog[open]")) lenis.stop();
  lenis.on("scroll", ScrollTrigger.update);
  const tick = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(tick);
    lenis.destroy();
    smoothScroll = undefined;
  };
});
const mm = gsap.matchMedia();
mm.add("(prefers-reduced-motion: no-preference)", () => {
  const headings = gsap.utils.toArray<HTMLElement>(
    ".section-top h2, .legacy-banner h2, .contact h2, .portfolio-page h1",
  );
  const splits = headings.map((heading) => {
    const label = heading.innerText.replace(/\s+/g, " ").trim();
    heading.classList.add("heading-reveal");
    return SplitText.create(heading, {
      type: "lines",
      linesClass: "heading-line",
      autoSplit: true,
      onSplit(self) {
        heading.setAttribute("aria-label", label);
        return gsap.from(self.lines, {
          z: 120,
          rotationY: -35,
          y: 35,
          opacity: 0,
          duration: 0.95,
          stagger: 0.14,
          ease: "back.out(1.05)",
          scrollTrigger: { trigger: heading, start: "top 86%", once: true },
          clearProps: "transform,opacity",
        });
      },
    });
  });
  const hero = document.querySelector(".hero");
  if (hero) {
    gsap.from(".wordmark-name", {
      y: 30,
      opacity: 0.3,
      duration: 0.85,
      stagger: 0.08,
      ease: "power3.out",
      clearProps: "opacity,transform",
    });
    gsap.from(".wordmark-amp", {
      scale: 0.88,
      rotation: -12,
      duration: 1.1,
      ease: "power3.out",
      clearProps: "transform",
    });
    gsap.from(".hero-sticker", {
      scale: 0.6,
      rotation: 0,
      duration: 0.8,
      delay: 0.3,
      stagger: 0.15,
      ease: "back.out(1.4)",
      clearProps: "transform",
    });
    gsap.to(".hero-identity", {
      yPercent: 12,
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
  const fine = window.matchMedia("(hover:hover) and (pointer:fine)");
  const amp = document.querySelector<HTMLElement>("#hero-amp");
  const onMove = (event: PointerEvent) => {
    if (!amp || !fine.matches || !hero) return;
    const rect = hero.getBoundingClientRect();
    gsap.to(amp, {
      rotationY: ((event.clientX - rect.left) / rect.width - 0.5) * 8,
      rotationX: ((event.clientY - rect.top) / rect.height - 0.5) * -6,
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
    splits.forEach((split) => split.revert());
    headings.forEach((heading) => heading.classList.remove("heading-reveal"));
    hero?.removeEventListener("pointermove", onMove as EventListener);
    hero?.removeEventListener("pointerleave", onLeave);
  };
});
document.fonts.ready.then(() => ScrollTrigger.refresh());
const entryMotion = gsap.matchMedia();
entryMotion.add("(prefers-reduced-motion: no-preference)", () => {
 if (!document.querySelector(".portfolio-page")) return;
 gsap.from(".portfolio-intro", {y:22,opacity:.35,duration:.7,ease:"power3.out"});
 gsap.utils.toArray<HTMLElement>(".portfolio-tile").forEach((tile,index)=>gsap.from(tile,{y:28,duration:.6,delay:(index%3)*.07,ease:"power3.out",scrollTrigger:{trigger:tile,start:"top 95%",once:true},clearProps:"transform"}));
});
function openProject(id: string) {
 const dialog=document.getElementById(`case-${id}`);
 if(!(dialog instanceof HTMLDialogElement) || dialog.open) return;
 const body=dialog.querySelector<HTMLElement>(".dialog-inner");
 dialog.showModal();
 body?.focus({preventScroll:true});
 if(body)body.scrollTop=0;
 smoothScroll?.stop();
 const url=new URL(location.href);url.searchParams.set("project",id);history.replaceState(null,"",url);
 if(!reducedMotion.matches) dialog.animate([{opacity:0,transform:"translateY(20px) scale(.97)"},{opacity:1,transform:"translateY(0) scale(1)"}],{duration:320,easing:"cubic-bezier(.16,1,.3,1)"});
}
document.querySelectorAll<HTMLButtonElement>("[data-dialog]").forEach(button=>button.addEventListener("click",()=>openProject((button.dataset.dialog || "").replace(/^case-/,""))));
document.querySelectorAll<HTMLDialogElement>(".case-dialog").forEach(dialog=>{
 dialog.addEventListener("close",()=>{smoothScroll?.start();const url=new URL(location.href);url.searchParams.delete("project");history.replaceState(null,"",url);});
 let closing=false;
 const close=()=>{
  if(closing)return;
  if(reducedMotion.matches){dialog.close();return;}
  closing=true;
  dialog.animate([{opacity:1,transform:"translateY(0) scale(1)"},{opacity:0,transform:"translateY(12px) scale(.98)"}],{duration:180,easing:"ease-in"}).finished.then(()=>{dialog.close();closing=false;});
 };
 dialog.querySelector(".dialog-close")?.addEventListener("click",close);
 dialog.addEventListener("cancel",event=>{event.preventDefault();close();});
 dialog.addEventListener("click",event=>{if(event.target===dialog)close();});
});

const requestedProject=new URL(location.href).searchParams.get("project");
if(requestedProject) openProject(requestedProject);
const filterButtons=document.querySelectorAll<HTMLButtonElement>(".portfolio-filters button[data-filter]");
filterButtons.forEach(button=>button.addEventListener("click",()=>{
 const filter=button.dataset.filter;
 filterButtons.forEach(item=>item.setAttribute("aria-pressed",String(item===button)));
 document.querySelectorAll<HTMLElement>(".portfolio-tile").forEach(tile=>{tile.hidden=filter!=="all"&&tile.dataset.category!==filter;});
}));
