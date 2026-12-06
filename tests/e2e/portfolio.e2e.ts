import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const projectPath = "/projects/yahuar-kart/";
const projectIndex = "/portfolio/projects/";
const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

test.use({ reducedMotion: "reduce" });

function commandInput(page: Page) {
  return page.getByRole("combobox", { name: "Portfolio command" });
}

function terminalOutput(page: Page) {
  return page.getByRole("region", { name: "Terminal output" });
}

function commandPalette(page: Page) {
  return page.getByRole("listbox", { name: "Portfolio commands" });
}

function entries(page: Page) {
  return terminalOutput(page).locator(".terminal-entry");
}

function shortcut(page: Page, name: string) {
  if (name === "/help" || name === "/clear") {
    return page.locator(".deck-hints").getByRole("button", { name, exact: true });
  }

  return page.locator(".terminal-shortcuts button").filter({
    has: page.getByText(name, { exact: true }),
  });
}

async function submit(page: Page, command: string) {
  const input = commandInput(page);
  await input.fill(command);
  await input.press("Enter");
}

test("resolves every command and presents results inline", async ({ page }) => {
  await page.goto("/");
  const commands = [
    ["/help", "Help"],
    ["/about", "About"],
    ["/projects", "Projects"],
    ["/experience", "Experience"],
    ["/skills", "Skills"],
    ["/now", "Now"],
    ["/contact", "Contact"],
    ["/open Yahuar Kart", "Yahuar Kart"],
    ["/OPEN ZEUS-GYM", "Zeus Gym"],
  ];

  for (const [index, [command, heading]] of commands.entries()) {
    await submit(page, command);
    await expect(entries(page)).toHaveCount(index + 1);
    await expect(
      entries(page).last().getByRole("heading", { name: heading, exact: true }),
    ).toBeVisible();
  }

  await expect(
    entries(page)
      .nth(6)
      .getByRole("link", { name: /GitHub/ }),
  ).toHaveAttribute("href", "https://github.com/zbango");
  await expect(
    entries(page)
      .nth(7)
      .getByRole("img", { name: /a red kart/i }),
  ).toBeAttached();
  await expect(entries(page).last()).toContainText("SQLite");
  await expect(page.getByRole("status").filter({ hasText: /Zeus Gym/i })).toHaveCount(1);
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await submit(page, "/clear");
  await expect(entries(page)).toHaveCount(0);
});

test("executes shortcuts, alias text, help links, and inline project choices", async ({ page }) => {
  await page.goto("/");
  const input = commandInput(page);
  await input.fill(" ");
  await input.press("Enter");
  await expect(entries(page)).toHaveCount(0);

  await shortcut(page, "/help").click();
  const help = entries(page).last();
  await expect(help.getByRole("heading", { name: "Help", exact: true })).toBeVisible();
  for (const command of [
    "/help",
    "/about",
    "/projects",
    "/experience",
    "/skills",
    "/now",
    "/contact",
    "/open",
    "/clear",
  ]) {
    await expect(help).toContainText(command);
  }
  await help.getByRole("button", { name: "/contact", exact: true }).click();
  await expect(
    entries(page).last().getByRole("heading", { name: "Contact", exact: true }),
  ).toBeVisible();

  await input.fill("  Show ME   your projects.  ");
  await page.getByRole("button", { name: "Submit command", exact: true }).click();
  const projects = entries(page).last();
  await expect(projects.getByRole("heading", { name: "Projects", exact: true })).toBeVisible();
  await expect(projects.getByText(/Mentoria|Code Factory|case study pending/i)).toHaveCount(0);
  await projects.getByRole("button", { name: "Open Yahuar Kart", exact: true }).click();

  const detail = entries(page).last();
  await expect(detail.getByRole("heading", { name: "Yahuar Kart", exact: true })).toBeVisible();
  await expect(detail.getByRole("img", { name: /a red kart/i })).toBeVisible();
  await expect(detail.locator(`a[href="${projectPath}"]`)).toBeAttached();
  await expect(page).toHaveURL("/");
});

test("keeps unsupported input inert and offers published projects when /open needs a target", async ({
  page,
}) => {
  await page.goto("/");
  await submit(page, "<script>window.__unsafe = true</script>");
  await expect(
    entries(page).last().getByRole("heading", { name: "Command not found" }),
  ).toBeVisible();
  await expect(entries(page).last().locator("script")).toHaveCount(0);
  await expect(entries(page).last()).toContainText("/help");

  for (const command of ["/open", "/open mentoria"]) {
    await submit(page, command);
    const response = entries(page).last();
    await expect(
      response.getByRole("heading", { name: "Open project", exact: true }),
    ).toBeVisible();
    await expect(
      response.getByRole("button", { name: "Open Yahuar Kart", exact: true }),
    ).toBeVisible();
    await expect(response.getByRole("button", { name: /Mentoria/i })).toHaveCount(0);
  }
});

test("recalls history, restores the draft, and clears only the output", async ({ page }) => {
  await page.goto("/");
  const input = commandInput(page);
  await submit(page, "/about");
  await submit(page, "projects");
  await expect(entries(page)).toHaveCount(2);
  await input.fill("my draft");

  await input.press("ArrowUp");
  await expect(input).toHaveValue("projects");
  await input.press("ArrowUp");
  await expect(input).toHaveValue("/about");
  await input.press("ArrowDown");
  await expect(input).toHaveValue("projects");
  await input.press("ArrowDown");
  await expect(input).toHaveValue("my draft");

  await shortcut(page, "/clear").click();
  await expect(entries(page)).toHaveCount(0);
  await expect(input).toHaveValue("");
  await input.press("ArrowUp");
  await expect(input).toHaveValue("/clear");
  await input.press("ArrowUp");
  await expect(input).toHaveValue("projects");
});

test("completes commands and project targets with Tab without trapping focus", async ({ page }) => {
  await page.goto("/");
  const input = commandInput(page);
  for (const [partial, completed] of [
    ["/pro", "/projects"],
    ["/open yah", "/open yahuar-kart"],
  ]) {
    await input.fill(partial);
    await input.press("Tab");
    await expect(input).toHaveValue(completed);
    await expect(input).toBeFocused();
  }

  await input.fill("/not-a-command");
  await input.press("Tab");
  await expect(page.getByRole("button", { name: /^(commands|command palette)$/i })).toBeFocused();
  await input.press("Tab");
  await expect(input).not.toBeFocused();
});

test("filters the command palette and executes a keyboard selection", async ({ page }) => {
  await page.goto("/");
  const input = commandInput(page);
  const menu = commandPalette(page);

  await input.fill("/");
  await expect(menu).toBeVisible();
  await expect(input).toHaveAttribute("aria-expanded", "true");
  await expect(input).toBeFocused();
  const firstId = await menu.getByRole("option").first().getAttribute("id");
  const secondId = await menu.getByRole("option").nth(1).getAttribute("id");
  expect(firstId).toBeTruthy();
  expect(secondId).toBeTruthy();

  await expect(input).toHaveAttribute("aria-activedescendant", firstId!);
  await expect(menu.getByRole("option", { selected: true })).toHaveAttribute("id", firstId!);
  await input.press("ArrowDown");
  await expect(input).toHaveAttribute("aria-activedescendant", secondId!);
  await input.press("ArrowUp");
  await expect(input).toHaveAttribute("aria-activedescendant", firstId!);
  await input.press("ArrowDown");
  await input.press("Enter");
  await expect(
    entries(page).last().getByRole("heading", { name: "About", exact: true }),
  ).toBeVisible();

  await input.fill("/pro");
  await expect(menu.getByRole("option")).toHaveCount(1);
  const projectOption = menu.getByRole("option", { name: /^\/projects(?:\s|$)/u });
  await expect(projectOption).toContainText(/browse the projects/i);
  await expect(projectOption.locator("svg")).toBeAttached();
  await input.press("Enter");
  await expect(
    entries(page).last().getByRole("heading", { name: "Projects", exact: true }),
  ).toBeVisible();
  await expect(menu).not.toBeVisible();
});

test("dismisses the palette and executes a subsequent pointer selection", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  const input = commandInput(page);
  const menu = commandPalette(page);

  await input.fill("/sk");
  await expect(menu).toBeVisible();
  await input.press("Escape");
  await expect(menu).not.toBeVisible();
  await expect(input).toHaveValue("/sk");
  await expect(input).toBeFocused();

  await input.fill("/ski");
  const option = menu.getByRole("option").filter({ hasText: "/skills" });
  await expect(option).toBeVisible();
  if (isMobile) await option.tap();
  else await option.click();

  await expect(
    entries(page).last().getByRole("heading", { name: "Skills", exact: true }),
  ).toBeVisible();
  await expect(menu).not.toBeVisible();
});

test("restores prompt focus after keyboard, shortcut, and inline commands @desktop", async ({
  page,
}) => {
  await page.goto("/");
  const input = commandInput(page);
  await submit(page, "/about");
  await expect(entries(page)).toHaveCount(1);
  await expect(input).toBeFocused();

  await shortcut(page, "/projects").click();
  await expect(entries(page)).toHaveCount(2);
  await expect(input).toBeFocused();

  await entries(page).last().getByRole("button", { name: "Open Yahuar Kart", exact: true }).click();
  await expect(entries(page)).toHaveCount(3);
  await expect(input).toBeFocused();
});

test("follows new output until the visitor reviews earlier results", async ({ page }) => {
  await page.goto("/");
  for (const [index, command] of [
    "/help",
    "/open yahuar-kart",
    "/projects",
    "/skills",
    "/now",
  ].entries()) {
    await submit(page, command);
    await expect(entries(page)).toHaveCount(index + 1);
  }

  const output = terminalOutput(page);
  await expect(
    entries(page).last().getByRole("heading", { name: "Now", exact: true }),
  ).toBeInViewport();
  await expect.poll(() => output.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);

  await output.hover();
  await page.mouse.wheel(0, -10_000);
  await expect.poll(() => output.evaluate((el) => el.scrollTop)).toBeLessThan(3);
  await expect(page.getByRole("button", { name: "Jump to latest" })).toBeVisible();
  await expect(
    entries(page).first().getByRole("heading", { name: "Help", exact: true }),
  ).toBeInViewport();
  await submit(page, "/contact");
  await expect(entries(page)).toHaveCount(6);
  await expect.poll(() => output.evaluate((el) => el.scrollTop)).toBeLessThan(3);
  await expect(
    entries(page).first().getByRole("heading", { name: "Help", exact: true }),
  ).toBeInViewport();

  await page.getByRole("button", { name: "Jump to latest" }).click();
  await expect(
    entries(page).last().getByRole("heading", { name: "Contact", exact: true }),
  ).toBeInViewport();
});

test("animates the native mascot around actual input and goes to sleep when inactive", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/");
  const mascot = page.locator(".terminal-character");
  const input = commandInput(page);
  await expect(mascot.locator("svg")).toBeAttached();
  await expect(mascot).toHaveAttribute("data-state", "idle");
  await expect(mascot).toHaveAttribute("data-mood", "neutral");
  await page.clock.fastForward(46_000);
  await expect(mascot).toHaveAttribute("data-state", "sleeping");

  await input.focus();
  await expect(mascot).toHaveAttribute("data-state", "listening");
  await input.fill("/about");
  await expect(mascot).toHaveAttribute("data-state", "listening");
  const states = await mascot.evaluateHandle((element) => {
    const values: (string | null)[] = [];
    const observer = new MutationObserver((records) => {
      values.push(...records.map((record) => record.oldValue));
    });
    observer.observe(element, {
      attributes: true,
      attributeFilter: ["data-state"],
      attributeOldValue: true,
    });
    return values;
  });

  await input.press("Enter");
  await expect(
    entries(page).last().getByRole("heading", { name: "About", exact: true }),
  ).toBeVisible();
  await expect(mascot).toHaveAttribute("data-mood", "happy");
  expect(await states.jsonValue()).toContain("thinking");
  await states.dispose();

  await submit(page, "/unknown");
  await expect(mascot).toHaveAttribute("data-mood", "confused");
});

test("moves the native mascot's gaze with the pointer and wakes it from sleep @desktop", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install();
  await page.goto("/");
  await page.clock.fastForward(2_000);
  const mascot = page.locator(".terminal-character");
  const nativeMascot = mascot
    .locator("[aria-label]")
    .filter({ has: page.locator("svg") })
    .first();
  const gaze = () =>
    nativeMascot.evaluate((element) =>
      Number(getComputedStyle(element).getPropertyValue("--mascot-look-x")),
    );

  await page.clock.fastForward(46_000);
  await expect(mascot).toHaveAttribute("data-state", "sleeping");
  await page.mouse.move(12, 410);
  await expect(mascot).toHaveAttribute("data-state", "idle");
  await expect.poll(gaze).toBeLessThan(0);
  await page.mouse.move(640, 410);
  await expect.poll(gaze).toBeGreaterThan(0);
});

test("greeting motion can be skipped and does not replay in the session", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install();
  await page.goto("/");
  const greeting = page.getByRole("heading", { name: "Hey, stranger.", exact: true });
  const skip = page.getByRole("button", { name: "Skip animation", exact: true });
  const mascot = page.locator(".terminal-character");

  await expect(greeting).toBeAttached();
  await expect(mascot).toHaveAttribute("data-state", "speaking");
  await expect(skip).toBeVisible();
  await skip.click();
  await expect(greeting).toBeVisible();
  await expect(skip).not.toBeVisible();

  await page.reload();
  await expect(greeting).toBeVisible();
  await expect(skip).not.toBeVisible();
  await expect(mascot).not.toHaveAttribute("data-state", "speaking");
});

test("keeps the prompt and rich results usable during short response motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const input = commandInput(page);
  await input.fill("/projects");
  await expect(input).toBeFocused();
  await input.press("Enter");

  const projects = entries(page).last();
  await expect(
    projects.getByRole("button", { name: "Open Yahuar Kart", exact: true }),
  ).toBeVisible();
  await submit(page, "/open yahuar-kart");
  const project = entries(page).last();
  await expect(project.getByRole("img", { name: /a red kart/i })).toBeVisible();
});

test("honors reduced motion while keeping mascot feedback", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const mascot = page.locator(".terminal-character");
  await expect(mascot.locator("svg")).toBeAttached();
  await submit(page, "/about");
  await expect(mascot).toHaveAttribute("data-mood", "happy");
  await expect
    .poll(() =>
      mascot.evaluate(
        (element) =>
          element
            .getAnimations({ subtree: true })
            .filter(({ playState }) => playState === "running").length,
      ),
    )
    .toBe(0);
});

test.describe("static portfolio", () => {
  test.use({ javaScriptEnabled: false });

  test("exposes each section and both published projects without JavaScript", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Browse portfolio" }).click();
    await expect(page).toHaveURL("/portfolio/about/");
    const navigation = page.getByRole("navigation", { name: "Portfolio sections" });
    for (const section of ["About", "Skills", "Now", "Contact", "Projects"]) {
      await navigation.getByRole("link", { name: section, exact: true }).click();
      await expect(page).toHaveURL(`/portfolio/${section.toLowerCase()}/`);
      await expect(
        page.getByRole("heading", { name: section, exact: true, level: 1 }),
      ).toBeVisible();
    }

    await page.getByRole("link", { name: "View Yahuar Kart" }).click();
    await expect(page).toHaveURL(projectPath);
    await expect(page.getByRole("main")).toContainText("Three.js");
    await page.getByRole("link", { name: /All projects/ }).click();
    await expect(page).toHaveURL(projectIndex);
    await page.getByRole("link", { name: "View Zeus Gym" }).click();
    await expect(page).toHaveURL("/projects/zeus-gym/");
    await expect(page.getByRole("main")).toContainText("SQLite");
    for (const slug of ["mentoria", "code-factory"]) {
      const response = await page.request.get(`/projects/${slug}/`);
      expect(response.status()).toBe(404);
    }
  });
});

test("passes automated WCAG checks on the terminal and inline project details", async ({
  page,
}) => {
  await page.goto("/");
  const check = async () => {
    const { violations } = await new AxeBuilder({ page }).withTags(wcagTags).analyze();
    expect(
      violations.map(({ id, nodes }) => ({
        id,
        elements: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
      })),
    ).toEqual([]);
  };

  await test.step("initial terminal", check);
  await commandInput(page).fill("/");
  await expect(commandPalette(page)).toBeVisible();
  await test.step("open command palette", check);
  await commandInput(page).press("Escape");
  await submit(page, "/open yahuar-kart");
  await expect(
    entries(page).last().getByRole("heading", { name: "Yahuar Kart", exact: true }),
  ).toBeVisible();
  await test.step("inline project", check);
});

test("fits both desktop review sizes and supports keyboard navigation @desktop", async ({
  page,
}) => {
  for (const [width, height] of [
    [1440, 900],
    [1280, 800],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to main content" })).toBeFocused();
    await expect(commandInput(page)).toBeInViewport();
    const terminal = await page.locator(".terminal-window").boundingBox();
    expect(terminal?.width).toBeGreaterThanOrEqual(width - 70);
    const console = await page.locator(".deck-console").boundingBox();
    expect(console?.width).toBeLessThan(width - 350);
    expect(terminal?.height).toBeGreaterThanOrEqual(height - 48);
    await expect(page.locator(".terminal-footer")).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
});

test("fits the mobile review size and supports touch exploration @mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const shortcutButtons = page.locator(".terminal-shortcuts button");
  expect(
    await shortcutButtons.evaluateAll((buttons) =>
      buttons.every(
        (button, index) =>
          index === 0 ||
          buttons[index - 1].getBoundingClientRect().right <= button.getBoundingClientRect().left,
      ),
    ),
  ).toBe(true);
  await shortcut(page, "/projects").tap();
  await expect(
    entries(page).last().getByRole("heading", { name: "Projects", exact: true }),
  ).toBeVisible();
  await entries(page).last().getByRole("button", { name: "Open Yahuar Kart", exact: true }).tap();
  await expect(
    entries(page).last().getByRole("heading", { name: "Yahuar Kart", exact: true }),
  ).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("keeps the focused mobile prompt reachable when usable height shrinks @mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const input = commandInput(page);
  await input.fill("/pro");
  await expect(commandPalette(page)).toBeVisible();
  await page.setViewportSize({ width: 390, height: 530 });
  await expect(page.locator(".deck-console")).toBeInViewport();
  await expect(input).toBeInViewport();
  await expect(input).toBeFocused();
  await input.press("Enter");
  await expect(
    entries(page).last().getByRole("heading", { name: "Projects", exact: true }),
  ).toBeInViewport();
});
