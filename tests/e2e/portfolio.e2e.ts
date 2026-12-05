import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const projectPath = "/projects/yahuar-kart/";
const projectIndex = "/portfolio/projects/";
const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

function commandInput(page: Page) {
  return page.getByRole("textbox", { name: "Portfolio command" });
}

async function submit(page: Page, command: string) {
  const input = commandInput(page);
  await input.fill(command);
  await input.press("Enter");
}

test("resolves shortcuts and presents each portfolio section", async ({ page }) => {
  await page.goto("/");
  const response = page.locator(".command-response");

  for (const [command, heading] of [
    ["/help", "Help"],
    ["/about", "About"],
    ["/projects", "Projects"],
    ["/experience", "Experience"],
    ["/skills", "Skills"],
    ["/now", "Now"],
    ["/contact", "Contact"],
  ]) {
    await submit(page, command);
    await expect(response.getByRole("heading", { name: heading, exact: true })).toBeVisible();
  }

  await expect(response.getByRole("link", { name: /GitHub/ })).toBeVisible();
  await expect(page.getByText("Interaction history (7)")).toBeVisible();
  await expect(page.getByRole("status")).toContainText("Contact");
});

test("offers usable suggestions for recognized and unsupported input", async ({ page }) => {
  await page.goto("/");
  const input = commandInput(page);
  const send = page.getByRole("button", { name: "Send", exact: true });
  const response = page.locator(".command-response");

  await expect(send).toBeDisabled();
  await input.fill("   ");
  await expect(send).toBeDisabled();
  await input.press("Enter");
  await expect(response).toHaveCount(0);

  await input.fill(" Show ME your projects. ");
  await send.click();
  await expect(response.getByRole("heading", { name: "Projects", exact: true })).toBeVisible();
  await expect(response.getByRole("heading", { name: "Yahuar Kart" })).toBeVisible();
  await expect(response.getByText(/Mentoria|Code Factory|case study pending/i)).toHaveCount(0);
  await page.getByRole("button", { name: "What technologies do you work with?" }).click();
  await expect(response.getByRole("heading", { name: "Skills", exact: true })).toBeFocused();
  await expect(page.getByRole("heading", { name: "Projects", exact: true })).toHaveCount(0);

  await submit(page, "<script>unknown command</script>");
  await expect(response.getByRole("heading", { name: "Prompt not recognized" })).toBeVisible();
  await expect(response.locator("script")).toHaveCount(0);
  await page.getByRole("button", { name: "What can I ask?" }).click();
  const available = response.getByRole("list");
  await expect(available.getByRole("listitem")).toHaveCount(8);
  await available.getByRole("button", { name: "/contact", exact: true }).click();
  await expect(response.getByRole("heading", { name: "Contact", exact: true })).toBeVisible();
});

test("recalls history by keyboard or selection and clears it", async ({ page }) => {
  await page.goto("/");
  const input = commandInput(page);
  await submit(page, "/about");
  await submit(page, "projects");
  await page.getByRole("button", { name: "Overview" }).click();
  await expect(page.getByRole("heading", { name: "Steven Tabango", exact: true })).toBeVisible();
  await expect(page.getByText("Interaction history (2)")).toBeVisible();
  await input.fill("my draft");

  await input.press("ArrowUp");
  await expect(input).toHaveValue("projects");
  await input.press("ArrowUp");
  await expect(input).toHaveValue("/about");
  await input.press("ArrowDown");
  await expect(input).toHaveValue("projects");
  await input.press("ArrowDown");
  await expect(input).toHaveValue("my draft");

  await page.getByText("Interaction history (2)").click();
  await page.getByRole("button", { name: "/about", exact: true }).click();
  await expect(input).toHaveValue("/about");
  await expect(input).toBeFocused();

  await submit(page, "/clear");
  await expect(page.locator(".command-response")).toHaveCount(0);
  await expect(page.getByText(/Interaction history \(/)).toHaveCount(0);
  await expect(page.getByRole("status")).toContainText("Interaction history cleared");
  await expect(input).toHaveValue("");
  await input.press("ArrowUp");
  await expect(input).toHaveValue("");
});

test("opens project details in context and links to the standalone page", async ({ page }) => {
  await page.goto("/");
  await submit(page, "/projects");
  const opener = page.locator(".command-response").getByRole("link", { name: "View Yahuar Kart" });
  await expect(opener).toHaveAttribute("href", projectPath);
  await opener.click();

  const dialog = page.getByRole("dialog", { name: "Yahuar Kart" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Close" })).toBeFocused();
  await expect(dialog).toContainText("Three.js");
  await expect(dialog.getByRole("img", { name: /a red kart/i })).toBeVisible();
  await expect(page).toHaveURL("/");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();

  await opener.click();
  await dialog.getByRole("link", { name: "Open full project page" }).click();
  await expect(page).toHaveURL(projectPath);
  await expect(page.getByRole("heading", { level: 1, name: "Yahuar Kart" })).toBeVisible();
});

test.describe("static portfolio", () => {
  test.use({ javaScriptEnabled: false });

  test("exposes each section and project details without JavaScript", async ({ page }) => {
    await page.goto("/");
    const navigation = page.getByRole("navigation", { name: "Portfolio sections" });
    await expect(navigation.getByRole("link", { name: "Experience", exact: true })).toHaveCount(0);
    for (const section of ["About", "Skills", "Now", "Contact", "Projects"]) {
      await navigation.getByRole("link", { name: section, exact: true }).click();
      await expect(page).toHaveURL(`/portfolio/${section.toLowerCase()}/`);
      await expect(
        page.getByRole("heading", { name: section, exact: true, level: 1 }),
      ).toBeVisible();
    }

    await page.getByRole("link", { name: "View Yahuar Kart" }).click();
    await expect(page).toHaveURL(projectPath);
    await expect(page.getByRole("heading", { level: 1, name: "Yahuar Kart" })).toBeVisible();
    await expect(page.getByRole("main")).toContainText("Three.js");
    await page.getByRole("link", { name: /All projects/ }).click();
    await expect(page).toHaveURL(projectIndex);
    for (const slug of ["mentoria", "code-factory"]) {
      const response = await page.request.get(`/projects/${slug}/`);
      expect(response.status()).toBe(404);
    }
  });
});

test("passes automated WCAG checks on the home page and project dialog", async ({ page }) => {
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

  await test.step("home page", check);
  await submit(page, "/projects");
  await page.locator(".command-response").getByRole("link", { name: "View Yahuar Kart" }).click();
  const dialog = page.getByRole("dialog", { name: "Yahuar Kart" });
  await expect
    .poll(() =>
      dialog.evaluate((element) => {
        for (let ancestor: Element | null = element; ancestor; ancestor = ancestor.parentElement) {
          if (getComputedStyle(ancestor).opacity !== "1") return false;
        }
        return true;
      }),
    )
    .toBe(true);
  await test.step("project dialog", check);
});

test("fits tablet widths and supports tab navigation @desktop", async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1180 });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to main content" })).toBeFocused();
  const viewport = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    contentWidth: document.documentElement.scrollWidth,
  }));
  expect(viewport.contentWidth).toBe(viewport.width);
  await expect(commandInput(page)).toBeVisible();
});

test("supports touch exploration without horizontal page overflow @mobile", async ({ page }) => {
  await page.goto("/");
  const viewport = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    contentWidth: document.documentElement.scrollWidth,
  }));
  expect(viewport.contentWidth).toBe(viewport.width);

  await page.getByRole("button", { name: "Show me your projects" }).tap();
  await expect(
    page.locator(".command-response").getByRole("heading", { name: "Projects", exact: true }),
  ).toBeVisible();
  await page.locator(".command-response").getByRole("link", { name: "View Yahuar Kart" }).tap();
  await expect(page.getByRole("dialog", { name: "Yahuar Kart" })).toBeVisible();
});
