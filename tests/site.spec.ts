import { expect, test, type Page } from "@playwright/test";

/**
 * Page-level flow for the Stitchloop concept landing page.
 * Runs in both the desktop (1440x1000) and mobile (390x844) projects.
 */

type Watch = { errors: string[]; externalRequests: string[] };

function watchPage(page: Page): Watch {
  const watch: Watch = { errors: [], externalRequests: [] };
  page.on("pageerror", (e) => watch.errors.push(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") watch.errors.push(msg.text());
  });
  page.on("request", (req) => {
    const { hostname, protocol } = new URL(req.url());
    if (protocol === "data:") return;
    if (hostname !== "127.0.0.1" && hostname !== "localhost") {
      watch.externalRequests.push(req.url());
    }
  });
  return watch;
}

test.describe("Stitchloop landing page", () => {
  test("introduces Stitchloop with a skip link and its own identity", async ({
    page,
  }) => {
    const watch = watchPage(page);
    await page.goto("/");

    await expect(page).toHaveTitle(/Stitchloop/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Describe the shirt you want",
    );

    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await skip.press("Enter");
    await expect(page.locator("#main")).toBeFocused();

    expect(watch.errors).toEqual([]);
    expect(watch.externalRequests).toEqual([]);
  });

  test("idea form validates empty input and echoes the brief", async ({
    page,
  }) => {
    const watch = watchPage(page);
    await page.goto("/");

    const form = page.getByRole("form", { name: "Garment brief" });
    const idea = form.getByLabel("Describe your garment");
    const submit = form.getByRole("button", { name: "Draft my garment" });
    const status = form.getByRole("status");

    await idea.fill("   ");
    await submit.click();
    await expect(
      form.getByText("Write a few words about your garment first."),
    ).toBeVisible();
    await expect(idea).toHaveAttribute("aria-invalid", "true");
    await expect(idea).toBeFocused();
    await expect(status).toBeEmpty();

    const brief = "A boxy cobalt tee with a small embroidered fox on the chest";
    await idea.fill(brief);
    await submit.click();
    await expect(status).toContainText(brief);
    await expect(status).toContainText("No AI request or order was sent");
    await expect(idea).not.toHaveAttribute("aria-invalid", "true");
    await expect(
      form.getByText("Write a few words about your garment first."),
    ).toBeHidden();

    expect(watch.errors).toEqual([]);
  });

  test("sample switcher swaps the garment preview", async ({ page }) => {
    await page.goto("/");

    const samples = page.getByRole("group", { name: "Sample designs" });
    const loop = samples.getByRole("button", { name: "Loop tee in chalk" });
    const hoodie = samples.getByRole("button", {
      name: "Grid hoodie in stone",
    });

    await expect(loop).toHaveAttribute("aria-pressed", "true");
    await expect(
      page.getByRole("img", { name: "Preview: Loop tee in chalk" }),
    ).toBeVisible();

    await hoodie.click();
    await expect(hoodie).toHaveAttribute("aria-pressed", "true");
    await expect(loop).toHaveAttribute("aria-pressed", "false");
    await expect(
      page.getByRole("img", { name: "Preview: Grid hoodie in stone" }),
    ).toBeVisible();
    await expect(
      page.getByRole("img", { name: "Preview: Loop tee in chalk" }),
    ).toHaveCount(0);

    await samples.getByRole("button", { name: "Rings tee in ink" }).click();
    await expect(
      page.getByRole("img", { name: "Preview: Rings tee in ink" }),
    ).toBeVisible();
  });

  test("size guide dialog closes by button, Escape and backdrop", async ({
    page,
  }) => {
    await page.goto("/");
    const open = page.getByRole("button", { name: "Size guide" });
    const dialog = page.getByRole("dialog", { name: "Size guide" });

    await open.click();
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Close" }).click();
    await expect(dialog).toBeHidden();

    await open.click();
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    await open.click();
    await expect(dialog).toBeVisible();
    await page.mouse.click(4, 4);
    await expect(dialog).toBeHidden();
  });

  test("process steps update number, title and description", async ({
    page,
  }) => {
    await page.goto("/");
    const process = page.getByRole("region", {
      name: "How a garment gets made",
    });
    const write = process.getByRole("button", { name: "Write", exact: true });
    const sew = process.getByRole("button", { name: "Sew", exact: true });

    await expect(write).toHaveAttribute("aria-pressed", "true");
    await expect(process.getByTestId("step-number")).toHaveText("01");

    await sew.click();
    await expect(sew).toHaveAttribute("aria-pressed", "true");
    await expect(write).toHaveAttribute("aria-pressed", "false");
    await expect(process.getByTestId("step-number")).toHaveText("04");
    await expect(
      process.getByRole("heading", { level: 3, name: "Sew" }),
    ).toBeVisible();
    await expect(process.getByTestId("step-copy")).toContainText("run size");
    await expect(process.getByTestId("step-copy")).toHaveAttribute(
      "aria-live",
      "polite",
    );

    await process.getByRole("button", { name: "Ship", exact: true }).click();
    await expect(process.getByTestId("step-number")).toHaveText("05");
    await expect(
      process.getByRole("heading", { level: 3, name: "Ship" }),
    ).toBeVisible();
  });

  test("comparison options update label, heading and detail", async ({
    page,
  }) => {
    await page.goto("/");
    const compare = page.getByRole("region", {
      name: "Other ways to get a garment made",
    });
    const own = compare.getByRole("button", { name: "On your own" });
    const team = compare.getByRole("button", { name: "With a hired team" });

    await expect(own).toHaveAttribute("aria-pressed", "true");
    await expect(
      compare.getByRole("heading", { name: "You chase every supplier." }),
    ).toBeVisible();

    await team.click();
    await expect(team).toHaveAttribute("aria-pressed", "true");
    await expect(own).toHaveAttribute("aria-pressed", "false");
    await expect(compare.getByTestId("compare-label")).toHaveText(
      "With a hired team",
    );
    await expect(
      compare.getByRole("heading", { name: "You run a small factory office." }),
    ).toBeVisible();
    await expect(compare.getByTestId("compare-detail")).toContainText(
      "salaries",
    );
  });

  test("recent runs, launch banner, FAQ and reminder form", async ({
    page,
  }) => {
    await page.goto("/");

    const runs = page.getByRole("region", { name: "Recent runs" });
    await expect(runs.getByRole("figure")).toHaveCount(4);

    const launch = page.getByRole("region", { name: /Hoodie Week/ });
    await expect(launch).toBeVisible();
    await launch.getByLabel("Email for the launch reminder").fill(
      "maker@example.com",
    );
    await launch.getByRole("button", { name: "Remind me" }).click();
    const note = launch.getByRole("status");
    await expect(note).toContainText("Nothing was sent or saved");
    await expect(note).not.toContainText(/visit|website/i);

    const faq = page.getByRole("region", { name: "Questions" });
    await faq.getByText("Does this page place real orders?").click();
    await expect(faq.getByText(/concept demo/i).first()).toBeVisible();

    await expect(page.getByRole("contentinfo")).toContainText("Stitchloop");
  });

  test("mobile menu toggles and nav links close it", async ({
    page,
  }, testInfo) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Main" });

    if (testInfo.project.name === "desktop") {
      await expect(page.getByRole("button", { name: "Menu" })).toBeHidden();
      await expect(
        nav.getByRole("link", { name: "How it works" }),
      ).toBeVisible();
      return;
    }

    const toggle = page.getByRole("button", { name: "Menu" });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(nav.getByRole("link", { name: "How it works" })).toBeHidden();

    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await nav.getByRole("link", { name: "How it works" }).click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(nav.getByRole("link", { name: "How it works" })).toBeHidden();

    await toggle.click();
    await page.keyboard.press("Escape");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  test("layout has no overflow, broken images or page errors", async ({
    page,
  }) => {
    const watch = watchPage(page);
    await page.goto("/");
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);

    const broken = await page
      .locator("img")
      .evaluateAll((images) =>
        (images as HTMLImageElement[])
          .filter((i) => !i.complete || i.naturalWidth === 0)
          .map((i) => i.getAttribute("src")),
      );
    expect(broken).toEqual([]);

    const unresolvedUses = await page.evaluate(() =>
      [...document.querySelectorAll("use")]
        .map((u) => u.getAttribute("href"))
        .filter((href) => !href || !document.querySelector(href)),
    );
    expect(unresolvedUses).toEqual([]);

    expect(watch.errors).toEqual([]);
    expect(watch.externalRequests).toEqual([]);
  });
});
