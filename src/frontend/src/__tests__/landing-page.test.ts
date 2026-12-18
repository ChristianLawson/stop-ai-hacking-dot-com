import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import html from "../../index.html?raw";

const GUIDE_TEXT: Record<string, string> = {
  en: "Free 10 step security guide, in 9 languages!",
  es: "Guía de seguridad gratis en 10 pasos, ¡en 9 idiomas!",
  zh: "免费10步安全指南，提供9种语言！",
  bn: "বিনামূল্যে ১০ ধাপের নিরাপত্তা গাইড, ৯টি ভাষায়!",
  ar: "دليل أمان مجاني من 10 خطوات، بـ 9 لغات!",
};

function inlineScript(source: string): string {
  const doc = new DOMParser().parseFromString(source, "text/html");
  const script = Array.from(doc.querySelectorAll("script")).find(
    (s) => !s.getAttribute("src"),
  );
  if (!script) throw new Error("inline script not found");
  return script.textContent ?? "";
}

function mountPage(): void {
  const doc = new DOMParser().parseFromString(html, "text/html");
  for (const s of Array.from(doc.querySelectorAll("script"))) {
    s.remove();
  }
  document.body.innerHTML = doc.body.innerHTML;
  // Run the page's own inline script against the mounted markup.
  new Function(inlineScript(html))();
}

function guideSpan(): HTMLElement {
  const el = document.querySelector<HTMLElement>("#guide [data-t='go']");
  if (!el) throw new Error("guide button text not found");
  return el;
}

describe("landing page green main button", () => {
  beforeEach(() => {
    vi.spyOn(window.HTMLMediaElement.prototype, "pause").mockImplementation(
      () => {},
    );
    localStorage.clear();
    mountPage();
  });

  it("shows the requested English text on first load", () => {
    expect(guideSpan().textContent).toBe(GUIDE_TEXT.en);
    expect(document.querySelector("#guide")?.textContent?.trim()).toBe(
      GUIDE_TEXT.en,
    );
  });

  it.each(Object.keys(GUIDE_TEXT))(
    "shows the requested text after choosing %s",
    (code) => {
      const button = document.querySelector<HTMLButtonElement>(
        `#langs button[data-l='${code}']`,
      );
      button?.click();
      expect(button?.getAttribute("aria-pressed")).toBe("true");
      expect(guideSpan().textContent).toBe(GUIDE_TEXT[code]);
    },
  );

  it("keeps the button link target unchanged", () => {
    expect(document.querySelector("#guide")?.getAttribute("href")).toBe(
      "https://claude.ai/artifact/4hNtTcZhTuuxWJUSF1rvw6",
    );
  });
});

describe("landing page language switching around the eyebrow", () => {
  const H1_TEXT: Record<string, string> = {
    en: "Don't let A.I. scammers hack your business.",
    es: "Los estafadores con I.A. hackean su negocio.",
    zh: "人工智能骗子正在黑掉您的生意。",
    bn: "এ.আই. প্রতারকেরা আপনার ব্যবসা হ্যাক করছে।",
    ar: "محتالو الذكاء الاصطناعي يخترقون عملك.",
  };

  beforeEach(() => {
    vi.spyOn(window.HTMLMediaElement.prototype, "pause").mockImplementation(
      () => {},
    );
    localStorage.clear();
    mountPage();
  });

  it("renders the eyebrow as a single translatable element", () => {
    expect(document.querySelectorAll(".eyebrow")).toHaveLength(1);
    expect(document.querySelector(".eyebrow")?.getAttribute("data-t")).toBe(
      "eyebrow",
    );
  });

  it("gives each language its own eyebrow text and restores English when switching back", () => {
    const click = (code: string) =>
      document
        .querySelector<HTMLButtonElement>(`#langs button[data-l='${code}']`)
        ?.click();
    const eyebrow = (): string =>
      document.querySelector(".eyebrow")?.textContent?.trim() ?? "";
    const english = eyebrow();
    expect(english.length).toBeGreaterThan(0);
    const seen = new Set<string>([english]);
    for (const code of ["es", "zh", "bn", "ar"]) {
      click(code);
      const text = eyebrow();
      expect(text.length).toBeGreaterThan(0);
      expect(seen.has(text)).toBe(false);
      seen.add(text);
    }
    click("en");
    expect(eyebrow()).toBe(english);
    expect(seen.size).toBe(5);
  });

  it.each(Object.keys(H1_TEXT))(
    "keeps the headline translated after choosing %s",
    (code) => {
      document
        .querySelector<HTMLButtonElement>(`#langs button[data-l='${code}']`)
        ?.click();
      expect(document.querySelector("h1")?.textContent).toBe(H1_TEXT[code]);
      expect(
        document.querySelector(".eyebrow")?.textContent?.trim().length,
      ).toBeGreaterThan(0);
    },
  );

  it("shows the new English headline on first load and in the static HTML", () => {
    expect(document.querySelector("h1")?.textContent).toBe(H1_TEXT.en);
    const doc = new DOMParser().parseFromString(html, "text/html");
    expect(doc.querySelector("h1")?.textContent).toBe(H1_TEXT.en);
  });

  it("keeps a single non-empty English headline that returns after switching back", () => {
    const click = (code: string) =>
      document
        .querySelector<HTMLButtonElement>(`#langs button[data-l='${code}']`)
        ?.click();
    expect(document.querySelectorAll("h1")).toHaveLength(1);
    const initial = document.querySelector("h1")?.textContent ?? "";
    expect(initial.trim().length).toBeGreaterThan(0);
    click("es");
    expect(document.querySelector("h1")?.textContent).toBe(H1_TEXT.es);
    click("en");
    expect(document.querySelector("h1")?.textContent).toBe(initial);
    expect(document.querySelector("h1")?.textContent).toBe(H1_TEXT.en);
  });

  it("switches the content direction to rtl for Arabic and back for English", () => {
    const click = (code: string) =>
      document
        .querySelector<HTMLButtonElement>(`#langs button[data-l='${code}']`)
        ?.click();
    click("ar");
    expect(document.documentElement.lang).toBe("ar");
    expect(document.getElementById("content")?.dir).toBe("rtl");
    click("en");
    expect(document.documentElement.lang).toBe("en");
    expect(document.getElementById("content")?.dir).toBe("ltr");
  });
});

describe("landing page sub-headline and button animation baseline", () => {
  const SUB_TRANSLATED: Record<string, string> = {
    es: "Llamadas falsas, facturas falsas, contraseñas robadas. Deténgalos en 10 pasos sencillos.",
    zh: "假电话、假账单、被盗密码。用10个简单步骤阻止他们。",
    bn: "ভুয়া ফোন কল, ভুয়া বিল, চুরি হওয়া পাসওয়ার্ড। ১০টি সহজ ধাপে এদের থামান।",
    ar: "مكالمات مزيفة، فواتير مزيفة، كلمات مرور مسروقة. أوقفهم في 10 خطوات بسيطة.",
  };

  beforeEach(() => {
    vi.spyOn(window.HTMLMediaElement.prototype, "pause").mockImplementation(
      () => {},
    );
    localStorage.clear();
    mountPage();
  });

  it("keeps the English sub-headline opening sentence", () => {
    const sub = document.querySelector(".sub");
    expect(sub?.textContent).toContain(
      "Fake calls, fake bills, stolen passwords.",
    );
    expect(sub?.textContent).toContain("10");
    expect(sub?.textContent).toContain("simple steps.");
  });

  it("keeps the sub-headline as one translatable element", () => {
    expect(document.querySelectorAll(".sub")).toHaveLength(1);
    expect(document.querySelector(".sub")?.getAttribute("data-t")).toBe("sub");
  });

  it.each(Object.keys(SUB_TRANSLATED))(
    "keeps the %s sub-headline translation unchanged",
    (code) => {
      document
        .querySelector<HTMLButtonElement>(`#langs button[data-l='${code}']`)
        ?.click();
      expect(document.querySelector(".sub")?.textContent).toBe(
        SUB_TRANSLATED[code],
      );
    },
  );

  it("returns to the English opening sentence after switching back", () => {
    const click = (code: string) =>
      document
        .querySelector<HTMLButtonElement>(`#langs button[data-l='${code}']`)
        ?.click();
    click("es");
    click("en");
    expect(document.querySelector(".sub")?.textContent).toContain(
      "Fake calls, fake bills, stolen passwords.",
    );
  });

  it("shows Stop hackers in 10 simple steps. in bold in the static HTML", () => {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const strong = doc.querySelector(".sub strong");
    expect(strong?.textContent).toBe("Stop hackers in 10 simple steps.");
    expect(doc.querySelectorAll(".sub strong")).toHaveLength(1);
  });

  it("shows the bold English sentence after mounting and after switching back to English", () => {
    const click = (code: string) =>
      document
        .querySelector<HTMLButtonElement>(`#langs button[data-l='${code}']`)
        ?.click();
    const boldText = () =>
      Array.from(document.querySelectorAll(".sub strong")).map(
        (el) => el.textContent,
      );
    expect(boldText()).toEqual(["Stop hackers in 10 simple steps."]);
    expect(document.querySelector(".sub")?.textContent).toBe(
      "Fake calls, fake bills, stolen passwords. Stop hackers in 10 simple steps.",
    );
    click("es");
    expect(boldText()).toEqual([]);
    click("en");
    expect(boldText()).toEqual(["Stop hackers in 10 simple steps."]);
  });

  it.each(Object.keys(SUB_TRANSLATED))(
    "does not bold anything in the %s sub-headline",
    (code) => {
      document
        .querySelector<HTMLButtonElement>(`#langs button[data-l='${code}']`)
        ?.click();
      expect(document.querySelectorAll(".sub strong")).toHaveLength(0);
    },
  );

  it("keeps the green button steady, with no pulsing or growing", () => {
    expect(html).not.toContain("@keyframes goGlow");
    expect(/\.go\{[^}]*animation:/.test(html)).toBe(false);
    expect(/\.go\{[^}]*scale\(/.test(html)).toBe(false);
  });

  it("uses a more opaque green glow colour than before in light mode", () => {
    const alpha = /--sah-go-glow:\s*rgba\(17,128,74,([\d.]+)\)/.exec(html);
    expect(Number.parseFloat(alpha?.[1] ?? "0")).toBeGreaterThan(0.45);
  });

});

describe("landing page share-preview meta descriptions", () => {
  const head = (): Document =>
    new DOMParser().parseFromString(html, "text/html");

  it("starts the og:description with Free:", () => {
    const content = head()
      .querySelector("meta[property='og:description']")
      ?.getAttribute("content");
    expect(content).toBeDefined();
    expect(content?.startsWith("Free:")).toBe(true);
  });

  it("starts the meta description with Free:", () => {
    const content = head()
      .querySelector("meta[name='description']")
      ?.getAttribute("content");
    expect(content).toBeDefined();
    expect(content?.startsWith("Free:")).toBe(true);
  });

  it("keeps a single og:description and a single meta description", () => {
    const doc = head();
    expect(
      doc.querySelectorAll("meta[property='og:description']"),
    ).toHaveLength(1);
    expect(doc.querySelectorAll("meta[name='description']")).toHaveLength(1);
  });

  it("keeps the descriptions describing the ten step guide after the prefix", () => {
    const doc = head();
    for (const selector of [
      "meta[property='og:description']",
      "meta[name='description']",
    ]) {
      const content =
        doc.querySelector(selector)?.getAttribute("content") ?? "";
      expect(content).toContain("10 simple steps");
    }
  });
});

describe("book card content and behaviour", () => {
  const BOOK_URL: Record<string, string> = {
    en: "https://docs.google.com/document/d/13VV2Sc0hcI0aT57-PA0jHqGLtMHyiBR8AO5uN2Sv8Qw/edit",
    es: "https://docs.google.com/document/d/156TPyJKkH2X0P7LsOa3rX9TcRZWe24PRJNMR53iLoF8/edit",
    zh: "https://drive.google.com/file/d/1P8J3o4Rjx5Uc8-_ZCAQDKv3AxlopCXjM/view",
    bn: "https://docs.google.com/document/d/1dMe3bD2QBTBEBw7yLg2b0uGi9xWMl99YUrR9OGcd5QM/edit",
    ar: "https://docs.google.com/document/d/12qnpY8Ousx5uf6rnPwZRLB-CIqFIWvK6NefaZAdTR_0/edit",
  };

  beforeEach(() => {
    vi.spyOn(window.HTMLMediaElement.prototype, "pause").mockImplementation(
      () => {},
    );
    vi.spyOn(window.HTMLMediaElement.prototype, "play").mockImplementation(() =>
      Promise.resolve(),
    );
    localStorage.clear();
    mountPage();
  });

  const click = (code: string) =>
    document
      .querySelector<HTMLButtonElement>(`#langs button[data-l='${code}']`)
      ?.click();

  it("keeps the cover, read link, listen button and player inside the book card", () => {
    const card = document.querySelector(".book");
    expect(card).not.toBeNull();
    const cover = card?.querySelector("img#cover");
    expect(cover?.getAttribute("alt")).toBe(
      "Small Business Security book cover",
    );
    expect(cover?.getAttribute("src")).toBe("covers/en.jpg");
    expect(card?.querySelector("a#book")).not.toBeNull();
    expect(card?.querySelector("button#listen-btn")).not.toBeNull();
    expect(card?.querySelector("#player")).not.toBeNull();
  });

  it.each(Object.keys(BOOK_URL))(
    "points the cover and read link at the %s edition",
    (code) => {
      click(code);
      expect(document.querySelector("#cover")?.getAttribute("src")).toBe(
        `covers/${code}.jpg`,
      );
      expect(document.querySelector("#book")?.getAttribute("href")).toBe(
        BOOK_URL[code],
      );
      expect(document.querySelector("#book")?.getAttribute("target")).toBe(
        "_blank",
      );
    },
  );

  it("opens and closes the audio player from the listen button", () => {
    const button = document.querySelector<HTMLButtonElement>("#listen-btn");
    const player = document.querySelector<HTMLElement>("#player");
    expect(player?.hidden).toBe(true);
    expect(button?.getAttribute("aria-expanded")).toBe("false");
    button?.click();
    expect(player?.hidden).toBe(false);
    expect(button?.getAttribute("aria-expanded")).toBe("true");
    expect(document.querySelector("#p-part")?.textContent).toBe("Part 1 of 12");
    button?.click();
    expect(player?.hidden).toBe(true);
    expect(button?.getAttribute("aria-expanded")).toBe("false");
  });

  it.each([
    ["en", "Read the full book", "Listen to the book"],
    ["es", "Lea el libro completo", "Escuche el libro"],
    ["zh", "阅读完整的书", "收听本书"],
    ["bn", "পুরো বইটি পড়ুন", "বইটি শুনুন"],
    ["ar", "اقرأ الكتاب كاملاً", "استمع إلى الكتاب"],
  ])(
    "labels the read and listen buttons in the book card for %s",
    (code, read, listen) => {
      click(code);
      expect(
        document.querySelector("aside.book a#book")?.textContent?.trim(),
      ).toBe(read);
      expect(
        document
          .querySelector("aside.book button#listen-btn")
          ?.textContent?.trim(),
      ).toBe(listen);
    },
  );

  it("uses an external listening page instead of the player for Chinese", () => {
    click("zh");
    expect(document.querySelector<HTMLElement>("#listen-btn")?.hidden).toBe(
      true,
    );
    const link = document.querySelector<HTMLAnchorElement>("#listen-link");
    expect(link?.hidden).toBe(false);
    expect(link?.getAttribute("href")).toBe(
      "https://claude.ai/artifact/JPxjjH56zDNUw28doFhpR3",
    );
    click("en");
    expect(document.querySelector<HTMLElement>("#listen-btn")?.hidden).toBe(
      false,
    );
    expect(document.querySelector<HTMLElement>("#listen-link")?.hidden).toBe(
      true,
    );
  });
});

describe("listen player play button label", () => {
  let paused = true;

  beforeEach(() => {
    paused = true;
    vi.spyOn(window.HTMLMediaElement.prototype, "pause").mockImplementation(
      () => {},
    );
    vi.spyOn(window.HTMLMediaElement.prototype, "play").mockImplementation(() =>
      Promise.resolve(),
    );
    vi.spyOn(
      window.HTMLMediaElement.prototype,
      "paused",
      "get",
    ).mockImplementation(() => paused);
    localStorage.clear();
    mountPage();
  });

  const playButton = (): HTMLElement => {
    const el = document.getElementById("p-play");
    if (!el) throw new Error("play button not found");
    return el;
  };

  it("keeps a single play button with an icon pair inside the player", () => {
    const player = document.querySelector("#player");
    expect(player?.querySelectorAll("#p-play")).toHaveLength(1);
    expect(playButton().querySelector("#p-ico-play")).not.toBeNull();
    expect(playButton().querySelector("#p-ico-pause")).not.toBeNull();
    expect(playButton().getAttribute("aria-label")).toBe("Play");
  });

  it("labels the button Play while paused and Pause while playing", () => {
    document.querySelector<HTMLButtonElement>("#listen-btn")?.click();
    expect(playButton().getAttribute("aria-label")).toBe("Play");
    // Render is re-run when the part changes; simulate audio already playing.
    paused = false;
    document.querySelector<HTMLButtonElement>("#p-next")?.click();
    expect(document.querySelector("#p-part")?.textContent).toBe("Part 2 of 12");
    expect(playButton().getAttribute("aria-label")).toBe("Pause");
    paused = true;
    document.querySelector<HTMLButtonElement>("#p-prev")?.click();
    expect(document.querySelector("#p-part")?.textContent).toBe("Part 1 of 12");
    expect(playButton().getAttribute("aria-label")).toBe("Play");
  });

  it("shows the play icon while paused and the pause icon while playing", () => {
    const icon = (id: string): Element => {
      const el = playButton().querySelector(id);
      if (!el) throw new Error(`${id} not found`);
      return el;
    };
    document.querySelector<HTMLButtonElement>("#listen-btn")?.click();
    expect(icon("#p-ico-play").hasAttribute("hidden")).toBe(false);
    expect(icon("#p-ico-pause").hasAttribute("hidden")).toBe(true);
    // Render is re-run when the part changes; simulate audio already playing.
    paused = false;
    document.querySelector<HTMLButtonElement>("#p-next")?.click();
    expect(icon("#p-ico-play").hasAttribute("hidden")).toBe(true);
    expect(icon("#p-ico-pause").hasAttribute("hidden")).toBe(false);
    paused = true;
    document.querySelector<HTMLButtonElement>("#p-prev")?.click();
    expect(icon("#p-ico-play").hasAttribute("hidden")).toBe(false);
    expect(icon("#p-ico-pause").hasAttribute("hidden")).toBe(true);
  });

  it("starts playback when the play button is clicked while paused", () => {
    document.querySelector<HTMLButtonElement>("#listen-btn")?.click();
    const play = vi.mocked(window.HTMLMediaElement.prototype.play);
    play.mockClear();
    playButton().click();
    expect(play).toHaveBeenCalled();
  });

  it("pauses playback when the play button is clicked while playing", () => {
    document.querySelector<HTMLButtonElement>("#listen-btn")?.click();
    paused = false;
    const pause = vi.mocked(window.HTMLMediaElement.prototype.pause);
    pause.mockClear();
    playButton().click();
    expect(pause).toHaveBeenCalled();
  });
});

describe("book card pinned to the bottom of the screen", () => {
  beforeEach(() => {
    vi.spyOn(window.HTMLMediaElement.prototype, "pause").mockImplementation(
      () => {},
    );
    vi.spyOn(window.HTMLMediaElement.prototype, "play").mockImplementation(() =>
      Promise.resolve(),
    );
    localStorage.clear();
    mountPage();
  });

  const ruleBody = (selector: string): string => {
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`${escaped}\\{([^}]*)\\}`).exec(html)?.[1] ?? "";
  };

  const wideBlock = (): string =>
    /@media \(min-width:880px\)\{([\s\S]*?)\n\}/.exec(html)?.[1] ?? "";

  it("fixes the book box to the lower right corner by default", () => {
    const rule = ruleBody(".book");
    expect(rule).toMatch(/position:\s*fixed/);
    expect(rule).toMatch(/(?<![-\w])right:\s*max\(16px/);
    expect(rule).toMatch(
      /(?<![-\w])bottom:\s*calc\(16px\s*\+\s*env\(safe-area-inset-bottom/,
    );
    expect(rule).toMatch(/(?<![-\w])left:\s*auto/);
    expect(rule).toMatch(/(?<![-\w])top:\s*auto/);
    // No rule anywhere makes the card static or relative.
    expect(html).not.toMatch(/\.book\{[^}]*position:\s*(static|relative)/);
    // Outside the 880px media block, every `.book{` position stays fixed.
    const outside = html.replace(
      /@media \(min-width:880px\)\{[\s\S]*?\n\}/,
      "",
    );
    const positions = Array.from(
      outside.matchAll(/(?:^|[}\s,])\.book\{[^}]*?position:\s*(\w+)/g),
    ).map((m) => m[1]);
    expect(positions.length).toBeGreaterThan(0);
    for (const value of positions) {
      expect(value).toBe("fixed");
    }
  });

  it("keeps the book box compact, never sticky or in a grid column", () => {
    const wide = wideBlock();
    expect(wide).not.toMatch(/\.book\{/);
    expect(wide).not.toMatch(/position:\s*sticky/);
    expect(wide).not.toMatch(/grid-template-columns/);
    expect(wide).not.toMatch(/grid-column/);
    expect(html).not.toMatch(/position:\s*sticky/);
    const book = ruleBody(".book");
    expect(book).toMatch(/width:\s*min\(360px,\s*calc\(100vw\s*-\s*32px\)\)/);
    expect(book).not.toMatch(/margin-inline:\s*auto/);
    expect(book).not.toMatch(/(?<![-\w])(?:left|right):\s*0[;\s]/);
  });

  it("floats as a fully rounded box with neutral transforms and no margin", () => {
    const base = ruleBody(".book");
    expect(base).toMatch(/transform:\s*none/);
    expect(base).toMatch(/translate:\s*none/);
    expect(base).toMatch(/(?<![-\w])margin:\s*0/);
    // Full border and rounded corners, not a bottom dock with a flat bottom edge.
    expect(base).toMatch(/border:\s*1px solid/);
    expect(base).not.toMatch(/border-bottom:\s*0/);
    expect(base).toMatch(/border-radius:\s*\d+px[;\s]/);
    expect(base).not.toMatch(/border-radius:\s*\d+px \d+px 0 0/);
    // A single .book rule positions the box; no media override restyles it.
    const rules = Array.from(
      html.matchAll(/(?:^|[{}\s,])\.book\{([^}]*)\}/g),
    ).map((m) => m[1] ?? "");
    expect(rules).toEqual([base]);
    expect(html).not.toMatch(/@media \(min-width:1100px\)\{\.book\{/);
  });

  it("keeps the Read the full book button in the flow inside the actions column", () => {
    const rule = /#book\.btn\{([^}]*)\}/.exec(html)?.[1] ?? "";
    expect(rule).toMatch(/position:\s*static/);
    expect(rule).not.toMatch(/position:\s*fixed/);
    const link = document.querySelector("aside.book .actions a#book.btn");
    expect(link).not.toBeNull();
  });

  it("keeps the footer reachable by reserving the measured dock height under the page", () => {
    const wrap = ruleBody(".wrap");
    expect(wrap).toMatch(
      /padding-bottom:\s*calc\(var\(--dock,\s*\d+px\)\s*\+\s*24px\s*\+\s*16px\s*\+\s*env\(safe-area-inset-bottom/,
    );
    // The wide override must not drop that reservation.
    expect(wideBlock()).not.toMatch(/padding-bottom/);
    // The dock height is published on load for both the wrapper and the root.
    expect(document.documentElement.style.getPropertyValue("--dock")).toMatch(
      /^\d+px$/,
    );
    // The footer lives inside the padded wrapper, after the dock in page order.
    const footer = document.querySelector("footer");
    expect(document.querySelector(".wrap")?.contains(footer ?? null)).toBe(
      true,
    );
    const card = document.querySelector("aside.book") as Node;
    expect(
      card.compareDocumentPosition(footer as Node) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("keeps reserving dock padding under the page at every width", () => {
    const wide = /\.wrap\{([^}]*)\}/.exec(wideBlock())?.[1] ?? "";
    expect(wide).not.toMatch(/padding-bottom:/);
    expect(ruleBody(".wrap")).toMatch(/padding-bottom:\s*calc\(var\(--dock/);
  });

  it("keeps hero, why section and book box in order as children of the layout", () => {
    const layout = document.querySelector("main.layout");
    const children = Array.from(layout?.children ?? []).map((c) =>
      c.matches("section.hero")
        ? "hero"
        : c.matches("section.why")
          ? "why"
          : c.matches("section.hacks")
            ? "hacks"
            : c.matches("aside.book")
              ? "book"
              : "other",
    );
    expect(children).toEqual(["hero", "why", "hacks", "book"]);
  });

  it("keeps the card inside the viewport so a tall open player can scroll", () => {
    const rule = ruleBody(".book");
    expect(rule).toMatch(/max-height:/);
    expect(rule).toMatch(/overflow:\s*auto/);
  });

  it("keeps the book box above the page content with a solid surface and all three controls inside", () => {
    const rule = ruleBody(".book");
    const z = /z-index:\s*(\d+)/.exec(rule);
    expect(Number.parseInt(z?.[1] ?? "0", 10)).toBeGreaterThan(1);
    expect(rule).toMatch(/background:\s*var\(--sah-surface\)/);
    expect(rule).toMatch(/min-width:\s*0/);
    const card = document.querySelector("aside.book");
    expect(card?.querySelector("img#cover")).not.toBeNull();
    expect(card?.querySelector("a#book.btn")).not.toBeNull();
    expect(card?.querySelector("button#listen-btn")).not.toBeNull();
    expect(document.querySelectorAll("aside.book")).toHaveLength(1);
  });

  it("reserves bottom padding on the page wrapper using the dock height", () => {
    const rule = ruleBody(".wrap");
    expect(rule).toMatch(/padding-bottom:\s*calc\(var\(--dock/);
  });

  it("publishes the dock height to the page wrapper on load", () => {
    const wrap = document.querySelector<HTMLElement>(".wrap");
    expect(wrap?.style.getPropertyValue("--dock")).toMatch(/^\d+px$/);
  });

  it("keeps the book card, header, hero and footer in the same page", () => {
    const card = document.querySelector("aside.book");
    expect(card).not.toBeNull();
    expect(document.querySelector(".wrap")?.contains(card ?? null)).toBe(true);
    expect(document.querySelector("footer")).not.toBeNull();
    expect(document.querySelector("footer #disc")).not.toBeNull();
  });

  it("shows the footer credit with the current year", () => {
    const year = document.querySelector("footer .credit #year");
    expect(year?.textContent).toBe(String(new Date().getFullYear()));
    expect(
      document.querySelector("footer .credit a")?.getAttribute("href"),
    ).toContain("https://caffeine.ai");
  });

  it("still opens and closes the audio player from the pinned card", () => {
    const button = document.querySelector<HTMLButtonElement>(
      "aside.book #listen-btn",
    );
    const player = document.querySelector<HTMLElement>("aside.book #player");
    expect(player?.hidden).toBe(true);
    button?.click();
    expect(player?.hidden).toBe(false);
    button?.click();
    expect(player?.hidden).toBe(true);
  });
});

describe("trust checks list and page order", () => {
  const TRUST: Record<string, string[]> = {
    en: ["No sign up", "No payment", "Nothing to download"],
    es: ["Sin registrarse", "Sin pagar", "Sin descargar nada"],
    zh: ["无需注册", "无需付款", "无需下载"],
    bn: ["নিবন্ধন লাগবে না", "টাকা লাগবে না", "কিছু ডাউনলোড করতে হবে না"],
    ar: ["بدون تسجيل", "بدون دفع", "بدون تحميل أي شيء"],
  };

  beforeEach(() => {
    vi.spyOn(window.HTMLMediaElement.prototype, "pause").mockImplementation(
      () => {},
    );
    localStorage.clear();
    mountPage();
  });

  const trustItems = (): string[] =>
    Array.from(document.querySelectorAll("ul.trust li")).map(
      (li) => li.textContent?.trim() ?? "",
    );

  it("shows the three English checks on first load", () => {
    expect(trustItems()).toEqual(TRUST.en);
  });

  it.each(Object.keys(TRUST))(
    "shows the %s checks after choosing the language",
    (code) => {
      document
        .querySelector<HTMLButtonElement>(`#langs button[data-l='${code}']`)
        ?.click();
      expect(trustItems()).toEqual(TRUST[code]);
      expect(document.querySelectorAll("ul.trust")).toHaveLength(1);
    },
  );

  it("places the checks list before the book box in the page", () => {
    const trust = document.querySelector("ul.trust");
    const book = document.querySelector("aside.book");
    expect(trust).not.toBeNull();
    expect(book).not.toBeNull();
    expect(
      (trust?.compareDocumentPosition(book as Node) ?? 0) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("keeps the page title block, checks and book box inside main", () => {
    const main = document.querySelector("main#content");
    expect(main?.contains(document.querySelector("h1") ?? null)).toBe(true);
    expect(main?.contains(document.querySelector("ul.trust") ?? null)).toBe(
      true,
    );
    expect(main?.contains(document.querySelector("aside.book") ?? null)).toBe(
      true,
    );
  });
});

describe("Why this site exists section", () => {
  const WHY: Record<
    string,
    {
      heading: string;
      lines: string[];
      stats: string[];
      guide: string;
      bold: string;
    }
  > = {
    en: {
      heading: "Why this site exists",
      lines: [
        "Ransomware hit 88% of small business breaches, against 39% at large companies (Verizon, 2025).",
        "The FBI logged 22,364 A.I. scam complaints in 2025, with $893 million lost.",
        "Scammers now use A.I. to copy voices, write perfect emails, and send fake bills.",
        "Small businesses cannot pay for computer or security staff.",
        "Big Tech is not helping them.",
      ],
      stats: ["88%", "$893 million"],
      guide: "This free guide gives you simple steps to stay safe.",
      bold: "free",
    },
    es: {
      heading: "Por qué existe este sitio",
      lines: [
        "El ransomware afectó al 88% de las filtraciones de datos en pequeños negocios, frente al 39% en las grandes empresas (Verizon, 2025).",
        "El FBI registró 22,364 denuncias de estafas con I.A. en 2025, con $893 millones perdidos.",
        "Los estafadores ahora usan I.A. para copiar voces, escribir correos perfectos y enviar facturas falsas.",
        "Los pequeños negocios no pueden pagar personal de informática ni de seguridad.",
        "Las grandes tecnológicas no los están ayudando.",
      ],
      stats: ["88%", "$893 millones"],
      guide: "Esta guía gratuita le da pasos sencillos para mantenerse seguro.",
      bold: "gratuita",
    },
    zh: {
      heading: "为什么有这个网站",
      lines: [
        "勒索软件占小商家数据泄露事件的88%，而大公司为39%（Verizon，2025）。",
        "FBI在2025年记录了22,364起人工智能诈骗投诉，损失高达893百万美元。",
        "骗子现在用人工智能模仿声音、写出完美的邮件、发送假账单。",
        "小商家请不起电脑或安全方面的工作人员。",
        "大型科技公司没有在帮助他们。",
      ],
      stats: ["88%", "893百万美元"],
      guide: "这份免费指南为您提供保持安全的简单步骤。",
      bold: "免费",
    },
    bn: {
      heading: "এই সাইট কেন আছে",
      lines: [
        "ছোট ব্যবসার ডেটা ফাঁসের 88% ঘটনায় র‍্যানসমওয়্যার ছিল, আর বড় কোম্পানিতে তা 39% (Verizon, 2025)।",
        "FBI 2025 সালে এ.আই. প্রতারণার 22,364টি অভিযোগ নথিভুক্ত করেছে, ক্ষতি $893 মিলিয়ন।",
        "প্রতারকেরা এখন এ.আই. ব্যবহার করে কণ্ঠস্বর নকল করে, নিখুঁত ইমেইল লেখে এবং ভুয়া বিল পাঠায়।",
        "ছোট ব্যবসা কম্পিউটার বা নিরাপত্তা কর্মীর খরচ দিতে পারে না।",
        "বিগ টেক তাদের সাহায্য করছে না।",
      ],
      stats: ["88%", "$893 মিলিয়ন"],
      guide: "এই বিনামূল্যের গাইড নিরাপদ থাকার সহজ ধাপ জানায়।",
      bold: "বিনামূল্যের",
    },
    ar: {
      heading: "لماذا وُجد هذا الموقع",
      lines: [
        "كانت برامج الفدية وراء 88% من اختراقات الأعمال الصغيرة، مقابل 39% في الشركات الكبيرة (Verizon, 2025).",
        "سجّل مكتب التحقيقات الفيدرالي 22,364 شكوى احتيال بالذكاء الاصطناعي في 2025، بخسائر بلغت 893 مليون دولار.",
        "يستخدم المحتالون الآن الذكاء الاصطناعي لتقليد الأصوات وكتابة رسائل بريد مثالية وإرسال فواتير مزيفة.",
        "لا تستطيع الأعمال الصغيرة دفع تكاليف موظفي الكمبيوتر أو الأمن.",
        "شركات التكنولوجيا الكبرى لا تساعدها.",
      ],
      stats: ["88%", "893 مليون دولار"],
      guide: "يمنحك هذا الدليل المجاني خطوات بسيطة للبقاء آمناً.",
      bold: "المجاني",
    },
  };

  const paragraphs = (): HTMLParagraphElement[] =>
    Array.from(section().querySelectorAll("p"));

  beforeEach(() => {
    vi.spyOn(window.HTMLMediaElement.prototype, "pause").mockImplementation(
      () => {},
    );
    localStorage.clear();
    mountPage();
  });

  const click = (code: string) =>
    document
      .querySelector<HTMLButtonElement>(`#langs button[data-l='${code}']`)
      ?.click();

  const section = (): Element => {
    const el = document.querySelector("section.why");
    if (!el) throw new Error("why section not found");
    return el;
  };

  it("sits between the trust checks and the book box in page order", () => {
    const trust = document.querySelector("ul.trust") as Node;
    const why = section();
    const book = document.querySelector("aside.book") as Node;
    expect(
      trust.compareDocumentPosition(why) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      why.compareDocumentPosition(book) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(document.querySelector("main#content")?.contains(why)).toBe(true);
    expect(why.contains(trust)).toBe(false);
    expect(why.contains(book)).toBe(false);
  });

  it.each(Object.keys(WHY))(
    "keeps the heading, five lines with bold statistics and the bold free guide line for %s",
    (code) => {
      const expected = WHY[code];
      if (!expected) throw new Error("missing fixture");
      click(code);
      const why = section();
      expect(why.querySelectorAll("h2")).toHaveLength(1);
      expect(why.querySelector("h2")?.textContent).toBe(expected.heading);
      const ps = paragraphs();
      expect(ps).toHaveLength(6);
      expect(ps.slice(0, 5).map((p) => p.textContent)).toEqual(expected.lines);
      // The two statistic lines come first, with figures bold.
      expect(
        ps
          .slice(0, 2)
          .map((p) =>
            Array.from(p.querySelectorAll("strong")).map((s) => s.textContent),
          ),
      ).toEqual([[expected.stats[0]], [expected.stats[1]]]);
      // The other lines carry no bold markup.
      for (const p of ps.slice(2, 5)) {
        expect(p.querySelectorAll("strong")).toHaveLength(0);
      }
      // The free guide line stays the final line of the section.
      const last = ps[ps.length - 1];
      expect(last?.textContent).toBe(expected.guide);
      expect(
        Array.from(last?.querySelectorAll("strong") ?? []).map(
          (s) => s.textContent,
        ),
      ).toEqual([expected.bold]);
      expect(
        Array.from(why.querySelectorAll("strong")).map((s) => s.textContent),
      ).toEqual([...expected.stats, expected.bold]);
    },
  );

  it("shows the English section on first load", () => {
    const expected = WHY.en;
    expect(section().querySelector("h2")?.textContent).toBe(expected?.heading);
    const ps = paragraphs();
    expect(ps.slice(0, 5).map((p) => p.textContent)).toEqual(expected?.lines);
    expect(ps[ps.length - 1]?.textContent).toBe(expected?.guide);
    expect(ps[ps.length - 1]?.querySelector("strong")?.textContent).toBe(
      "free",
    );
    expect(
      Array.from(section().querySelectorAll("strong")).map(
        (s) => s.textContent,
      ),
    ).toEqual(["88%", "$893 million", "free"]);
  });

  it.each(Object.keys(WHY))(
    "keeps the unchanged lines, bold figures and final guide line for %s regardless of line order",
    (code) => {
      const expected = WHY[code];
      if (!expected) throw new Error("missing fixture");
      click(code);
      const ps = paragraphs();
      expect(ps).toHaveLength(6);
      const byText = (text: string): HTMLParagraphElement | undefined =>
        ps.find((p) => p.textContent === text);
      // Lines the request leaves alone: the two middle lines, both statistics.
      for (const index of [2, 3]) {
        expect(byText(expected.lines[index] ?? "")).toBeDefined();
      }
      const boldOf = (p: HTMLParagraphElement | undefined): string[] =>
        Array.from(p?.querySelectorAll("strong") ?? []).map(
          (s) => s.textContent ?? "",
        );
      expect(boldOf(byText(expected.lines[0] ?? ""))).toEqual([
        expected.stats[0],
      ]);
      expect(boldOf(byText(expected.lines[1] ?? ""))).toEqual([
        expected.stats[1],
      ]);
      // The free guide line is still last, with its bold word.
      const last = ps[ps.length - 1];
      expect(last?.textContent).toBe(expected.guide);
      expect(boldOf(last)).toEqual([expected.bold]);
      expect(section().querySelectorAll("strong")).toHaveLength(3);
      expect(section().textContent).not.toContain("<strong>");
    },
  );

  it("lists the statistics first and Big Tech line in the static HTML without JavaScript", () => {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const keys = Array.from(doc.querySelectorAll("section.why p")).map((p) =>
      p.getAttribute("data-t"),
    );
    expect(keys).toEqual(["why3a", "why3b", "why1", "why2", "why3", "why4"]);
    expect(doc.querySelector("section.why [data-t='why3']")?.textContent).toBe(
      "Big Tech is not helping them.",
    );
    expect(html).not.toContain("No company is helping them.");
  });

  it("keeps the bold words as real markup after switching languages and back", () => {
    for (const code of ["es", "ar", "en", "zh", "en"]) {
      click(code);
      const ps = paragraphs();
      expect(ps).toHaveLength(6);
      expect(ps[ps.length - 1]?.querySelectorAll("strong").length).toBe(1);
      expect(section().querySelectorAll("strong")).toHaveLength(3);
      expect(section().textContent).not.toContain("<strong>");
    }
    const ps = paragraphs();
    expect(ps[ps.length - 1]?.querySelector("strong")?.textContent).toBe(
      "free",
    );
    expect(ps[0]?.querySelector("strong")?.textContent).toBe("88%");
    expect(ps[1]?.querySelector("strong")?.textContent).toBe("$893 million");
    expect(ps[4]?.textContent).toBe("Big Tech is not helping them.");
  });
});

describe("footer share button and disclaimer baseline", () => {
  const SHARE_URL = "https://www.stopaihacking.com";
  const COPIED: Record<string, string> = {
    en: "Link copied.",
    es: "Enlace copiado.",
  };

  beforeEach(() => {
    vi.spyOn(window.HTMLMediaElement.prototype, "pause").mockImplementation(
      () => {},
    );
    localStorage.clear();
    mountPage();
  });

  afterEach(() => {
    Reflect.deleteProperty(navigator, "share");
    Reflect.deleteProperty(navigator, "clipboard");
  });

  const click = (code: string) =>
    document
      .querySelector<HTMLButtonElement>(`#langs button[data-l='${code}']`)
      ?.click();

  const footerShare = (): HTMLButtonElement => {
    const el = document.querySelector<HTMLButtonElement>("footer #share-btn");
    if (!el) throw new Error("footer share button not found");
    return el;
  };

  it("keeps the footer share button labelled and the disclaimer collapsed", () => {
    expect(footerShare().textContent?.trim()).toBe(
      "Send this to a business owner you know",
    );
    const disc = document.querySelector<HTMLDetailsElement>("footer #disc");
    expect(disc?.open).toBe(false);
    expect(disc?.querySelector("summary")?.textContent).toBe("Disclaimer");
    click("es");
    expect(footerShare().textContent?.trim()).toBe(
      "Envíe esto a un dueño de negocio que conozca",
    );
    expect(disc?.querySelector("summary")?.textContent).toBe("Aviso");
  });

  it("shares the site link with the native share sheet from the footer button", () => {
    const share = vi.fn<(data: ShareData) => Promise<void>>(() =>
      Promise.resolve(),
    );
    Object.defineProperty(navigator, "share", {
      value: share,
      configurable: true,
    });
    footerShare().click();
    expect(share).toHaveBeenCalledTimes(1);
    expect(share.mock.calls[0]?.[0]).toMatchObject({
      url: SHARE_URL,
      text: "A.I. scammers are targeting small businesses. Stop them in 10 simple steps.",
    });
  });

  it.each(Object.keys(COPIED))(
    "copies the link and confirms in %s when native share is unavailable",
    async (code) => {
      const writeText = vi.fn<(text: string) => Promise<void>>(() =>
        Promise.resolve(),
      );
      Object.defineProperty(navigator, "clipboard", {
        value: { writeText },
        configurable: true,
      });
      click(code);
      footerShare().click();
      await Promise.resolve();
      await Promise.resolve();
      expect(writeText).toHaveBeenCalledWith(SHARE_URL);
      expect(document.querySelector("#share-msg")?.textContent).toBe(
        COPIED[code],
      );
    },
  );

  it("clears the share confirmation when the language changes", async () => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: () => Promise.resolve() },
      configurable: true,
    });
    footerShare().click();
    await Promise.resolve();
    await Promise.resolve();
    expect(document.querySelector("#share-msg")?.textContent).toBe(COPIED.en);
    click("es");
    expect(document.querySelector("#share-msg")?.textContent).toBe("");
  });

  it("has exactly one share button, inside footer.bottom, and no header share", () => {
    expect(document.querySelectorAll("#share-btn")).toHaveLength(1);
    expect(document.querySelector("footer.bottom #share-btn")).not.toBeNull();
    expect(document.querySelector("#share-top")).toBeNull();
    expect(document.querySelector("header #share-btn")).toBeNull();
    const doc = new DOMParser().parseFromString(html, "text/html");
    expect(doc.querySelectorAll("#share-btn")).toHaveLength(1);
    expect(doc.querySelector("#share-top")).toBeNull();
  });

  it("puts the StopAIHacking.com brand in the footer and not in the header", () => {
    const brand = document.querySelector("footer.bottom .brand");
    expect(brand?.textContent?.trim()).toBe("StopAIHacking.com");
    expect(document.querySelectorAll(".brand")).toHaveLength(1);
    expect(document.querySelector("header .brand")).toBeNull();
    expect(document.querySelector("header")?.textContent).not.toContain(
      "StopAIHacking.com",
    );
  });

  it.each(["es", "zh", "bn", "ar", "en"])(
    "keeps the footer brand and single share button after choosing %s",
    (code) => {
      click(code);
      expect(document.querySelectorAll("#share-btn")).toHaveLength(1);
      expect(
        document.querySelector("footer.bottom .brand")?.textContent?.trim(),
      ).toBe("StopAIHacking.com");
      expect(document.querySelector("#share-top")).toBeNull();
    },
  );
});

describe("Read the full book button pinned bottom right", () => {
  beforeEach(() => {
    vi.spyOn(window.HTMLMediaElement.prototype, "pause").mockImplementation(
      () => {},
    );
    localStorage.clear();
    mountPage();
  });

  const baseRule = (): string => /#book\.btn\{([^}]*)\}/.exec(html)?.[1] ?? "";

  const wideBlock = (): string =>
    /@media \(min-width:880px\)\{([\s\S]*?)\n\}/.exec(html)?.[1] ?? "";

  it("is a static in-flow button, not separately fixed to the viewport", () => {
    const rule = baseRule();
    expect(rule).not.toBe("");
    expect(rule).toMatch(/position:\s*static/);
    expect(rule).not.toMatch(/position:\s*fixed/);
    expect(rule).toMatch(/width:\s*100%/);
  });

  it("rides in the lower right corner through the book box that holds it", () => {
    const box = /\.book\{([^}]*)\}/.exec(html)?.[1] ?? "";
    expect(box).toMatch(/position:\s*fixed/);
    expect(box).toMatch(/(?<![-\w])right:\s*max\(16px/);
    const z = /z-index:\s*(\d+)/.exec(box);
    expect(Number.parseInt(z?.[1] ?? "0", 10)).toBeGreaterThan(1);
    expect(
      document.querySelector("aside.book div.actions a#book.btn"),
    ).not.toBeNull();
  });

  it("has no wide-width override for the button or box", () => {
    expect(wideBlock()).not.toMatch(/#book/);
    expect(wideBlock()).not.toMatch(/\.book\{/);
  });

  it("leaves room under the page content so the box never covers the footer", () => {
    const narrow = /\.wrap\{([^}]*)\}/.exec(html)?.[1] ?? "";
    expect(narrow).toMatch(
      /padding-bottom:\s*calc\(var\(--dock,\s*\d+px\)\s*\+\s*24px\s*\+\s*16px/,
    );
  });

  it("keeps the read button distinct from the green guide button", () => {
    const read = document.querySelector("a#book");
    expect(read?.classList.contains("go")).toBe(false);
    expect(document.querySelector("#guide")?.id).not.toBe("book");
    expect(html).toMatch(/#book\.btn:hover\{/);
  });

  it("keeps the read link in the book card with its label and target", () => {
    const link = document.querySelector<HTMLAnchorElement>("aside.book a#book");
    expect(link).not.toBeNull();
    expect(link?.classList.contains("btn")).toBe(true);
    expect(link?.textContent?.trim()).toBe("Read the full book");
    expect(link?.getAttribute("href")).toBe(
      "https://docs.google.com/document/d/13VV2Sc0hcI0aT57-PA0jHqGLtMHyiBR8AO5uN2Sv8Qw/edit",
    );
    expect(document.querySelectorAll("#book")).toHaveLength(1);
  });

  it("keeps the button present and linked after switching to Arabic", () => {
    document
      .querySelector<HTMLButtonElement>("#langs button[data-l='ar']")
      ?.click();
    const link = document.querySelector<HTMLAnchorElement>("a#book");
    expect(link?.textContent?.trim()).toBe("اقرأ الكتاب كاملاً");
    expect(link?.getAttribute("href")).toBe(
      "https://docs.google.com/document/d/12qnpY8Ousx5uf6rnPwZRLB-CIqFIWvK6NefaZAdTR_0/edit",
    );
    expect(html).not.toMatch(
      /#book\.btn\{[^}]*(?:position:\s*(?:fixed|relative|absolute)|display:\s*none)/,
    );
    expect(link?.closest("aside.book")).not.toBeNull();
  });
});

describe("why2 line says small business", () => {
  const WHY2: Record<string, string> = {
    en: "Small businesses cannot pay for computer or security staff.",
    es: "Los pequeños negocios no pueden pagar personal de informática ni de seguridad.",
    zh: "小商家请不起电脑或安全方面的工作人员。",
    bn: "ছোট ব্যবসা কম্পিউটার বা নিরাপত্তা কর্মীর খরচ দিতে পারে না।",
    ar: "لا تستطيع الأعمال الصغيرة دفع تكاليف موظفي الكمبيوتر أو الأمن.",
  };

  beforeEach(() => {
    vi.spyOn(window.HTMLMediaElement.prototype, "pause").mockImplementation(
      () => {},
    );
    localStorage.clear();
    mountPage();
  });

  it("says small businesses in the static English HTML", () => {
    const doc = new DOMParser().parseFromString(html, "text/html");
    expect(doc.querySelector("section.why [data-t='why2']")?.textContent).toBe(
      WHY2.en,
    );
    expect(html).not.toContain("Small shops");
  });

  it.each(Object.keys(WHY2))("shows the why2 line for %s", (code) => {
    document
      .querySelector<HTMLButtonElement>(`#langs button[data-l='${code}']`)
      ?.click();
    expect(
      document.querySelector("section.why [data-t='why2']")?.textContent,
    ).toBe(WHY2[code]);
  });
});

describe("For Small Business Owners line", () => {
  const EYEBROW_TEXT: Record<string, string> = {
    en: "Free Cyber Security for Small Business Owners",
    es: "Ciberseguridad gratis para dueños de pequeños negocios",
    zh: "写给小商家店主的免费网络安全",
    bn: "ছোট ব্যবসার মালিকদের জন্য বিনামূল্যে সাইবার নিরাপত্তা",
    ar: "أمن سيبراني مجاني لأصحاب الأعمال الصغيرة",
  };

  beforeEach(() => {
    vi.spyOn(window.HTMLMediaElement.prototype, "pause").mockImplementation(
      () => {},
    );
    localStorage.clear();
  });

  it("uses a larger font size than 1.125rem", () => {
    const rule = /\.eyebrow\{[^}]*\}/.exec(html)?.[0] ?? "";
    const size = /font-size:\s*([\d.]+)rem/.exec(rule);
    expect(size).not.toBeNull();
    expect(Number.parseFloat(size?.[1] ?? "0")).toBeGreaterThan(1.125);
  });

  it("is one size larger at 1.75rem and still wraps within a phone width", () => {
    const rule = /\.eyebrow\{[^}]*\}/.exec(html)?.[0] ?? "";
    const size = /font-size:\s*([\d.]+)rem/.exec(rule);
    expect(Number.parseFloat(size?.[1] ?? "0")).toBe(1.75);
    expect(rule).toMatch(/max-width:\s*100%/);
    expect(rule).toMatch(/overflow-wrap:\s*anywhere/);
  });

  it("shows the English eyebrow text on first load", () => {
    mountPage();
    const eyebrow = document.querySelector(".eyebrow");
    expect(eyebrow?.textContent).toBe(EYEBROW_TEXT.en);
  });

  it.each(Object.keys(EYEBROW_TEXT))(
    "shows the matching eyebrow translation after choosing %s",
    (code) => {
      mountPage();
      document
        .querySelector<HTMLButtonElement>(`#langs button[data-l='${code}']`)
        ?.click();
      expect(document.querySelector(".eyebrow")?.textContent).toBe(
        EYEBROW_TEXT[code],
      );
    },
  );
});

describe("trust details: author, contact, privacy and direct links", () => {
  beforeEach(() => {
    vi.spyOn(window.HTMLMediaElement.prototype, "pause").mockImplementation(
      () => {},
    );
    localStorage.clear();
    mountPage();
  });

  const click = (code: string) =>
    document
      .querySelector<HTMLButtonElement>(`#langs button[data-l='${code}']`)
      ?.click();

  for (const code of ["en", "es", "zh", "bn", "ar"]) {
    it(`names the author, shows the contact email and the privacy line in ${code}`, () => {
      click(code);
      const who = document.querySelector("footer #who");
      expect(who).not.toBeNull();
      expect(who?.textContent).toContain("Christian Lawson");
      const mail = who?.querySelector<HTMLAnchorElement>("a[href^='mailto:']");
      expect(mail?.getAttribute("href")).toBe(
        "mailto:lawson.christian@gmail.com",
      );
      expect(who?.querySelector("[data-t='priv']")?.textContent?.length).toBeGreaterThan(20);
      expect(document.querySelector("#disc p")?.textContent).toContain(
        "Christian Lawson",
      );
    });
  }

  it("uses no short links anywhere on the page", () => {
    expect(html).not.toContain("tinyurl.com");
  });
});

describe("recent attacks section", () => {
  beforeEach(() => {
    vi.spyOn(window.HTMLMediaElement.prototype, "pause").mockImplementation(
      () => {},
    );
    localStorage.clear();
    mountPage();
  });

  const click = (code: string) =>
    document
      .querySelector<HTMLButtonElement>(`#langs button[data-l='${code}']`)
      ?.click();

  it("lists six attacks, each with a month, a name, a line and a real source link", () => {
    const items = document.querySelectorAll("#hacks .hack");
    expect(items).toHaveLength(6);
    for (const li of Array.from(items)) {
      expect(li.querySelector(".hack-when")?.textContent?.trim()).not.toBe("");
      expect(li.querySelector(".hack-org")?.textContent?.trim()).not.toBe("");
      expect(li.querySelector(".hack-what")?.textContent?.trim()).not.toBe("");
      const href = li.querySelector("a.hack-src")?.getAttribute("href") ?? "";
      expect(href).toMatch(/^https:\/\//);
      expect(href).not.toContain("tinyurl");
    }
  });

  for (const code of ["es", "zh", "bn", "ar"]) {
    it(`translates the section into ${code} and back to English`, () => {
      const english = document.querySelector("#hacks .hack-what")?.textContent;
      click(code);
      expect(document.querySelector("#hacks h2")?.textContent).not.toBe(
        "Recent attacks in America",
      );
      expect(document.querySelector("#hacks .hack-what")?.textContent).not.toBe(
        english,
      );
      click("en");
      expect(document.querySelector("#hacks .hack-what")?.textContent).toBe(
        english,
      );
    });
  }
});
