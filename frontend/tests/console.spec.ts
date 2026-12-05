import { test, expect } from "@playwright/test";
import path from "node:path";
test("real defective and clean inspections, viewer, downloads and refresh", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.getByText("OPTICAL ARRAY ONLINE")).toBeVisible();
  const runCheck = page.getByRole("button", { name: "Run Check" });
  await expect(runCheck).toBeDisabled();
  await expect(page.getByLabel("Comparison preset")).toBeHidden();
  await page.getByText("Check settings", { exact: true }).click();
  await expect(page.getByLabel("Comparison preset")).toBeVisible();
  await page.getByText("Check settings", { exact: true }).click();
  await page.getByRole("button", { name: "Try Example" }).click();
  await expect(runCheck).toBeEnabled();
  await runCheck.click();
  await expect(page.locator(".status-card h2")).toHaveText(
    /REVIEW REQUIRED|FAIL/,
    { timeout: 60000 },
  );
  await expect(page.getByRole("link", { name: /Review findings/ })).toBeVisible();
  await expect(page.locator(".findings button").first()).toBeVisible();
  await page.getByRole("button", { name: "overlay", exact: true }).click();
  await page.getByRole("button", { name: "Zoom in" }).click();
  await expect(page.locator(".zoom span")).toHaveText("125%");
  await page.locator(".findings button").first().click();
  await expect(page.locator(".finding-detail")).toBeVisible();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("link", { name: "PDF REPORT" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/report.pdf$/);
  await page.screenshot({
    path: testInfo.outputPath("console-inspection.png"),
    fullPage: true,
  });
  await page.reload();
  await expect(page.locator(".status-card h2")).toHaveText(
    /REVIEW REQUIRED|FAIL/,
    { timeout: 20000 },
  );
  await page.getByText("More examples", { exact: true }).click();
  await page.getByLabel("Use matching files (no defects)").check();
  await page.getByRole("button", { name: /Solar Soda/ }).click();
  await runCheck.click();
  await expect(page.locator(".status-card h2")).toHaveText("PASS", {
    timeout: 60000,
  });
  expect(errors).toEqual([]);
});
test("uploads, multipage selection and mobile layout", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Try Example" })).toBeInViewport();
  await page
    .getByLabel("Upload approved master")
    .setInputFiles(path.resolve("../dataset/multipage.pdf"));
  await expect(page.getByLabel("reference page")).toHaveCount(1);
  await page.getByLabel("reference page").selectOption("1");
  await page
    .getByLabel("Upload proof to check")
    .setInputFiles(path.resolve("../dataset/cmyk.tiff"));
  await expect(
    page.getByRole("button", { name: "Run Check" }),
  ).toBeEnabled();
  await expect(page.getByRole("button", { name: "Run Check" })).toBeInViewport();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();
  await page.screenshot({ path: testInfo.outputPath("console-mobile.png"), fullPage: true });
});
test("clean initial console screenshot", async ({ page }, testInfo) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.locator(".status-card h2")).toHaveText("STANDING BY");
  await page.screenshot({ path: testInfo.outputPath("console.png"), fullPage: true });
});

test("the tutorial is optional, keyboard-accessible, and keeps current work", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const tutorial = page.getByRole("dialog");
  const launch = page.getByRole("button", { name: "Tutorial", exact: true });
  await expect(tutorial).toBeHidden();
  await expect(page.getByText("© 2026 Built By Magnus", { exact: true })).toBeVisible();
  await launch.click();
  await expect(tutorial.getByRole("heading", { name: "Add your artwork" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(tutorial.getByRole("button", { name: "Next" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(tutorial.getByRole("heading", { name: "Run the check" })).toBeFocused();
  await tutorial.getByRole("button", { name: "Back" }).click();
  await expect(tutorial.getByText("Step 1 of 3")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(tutorial).toBeHidden();
  await expect(launch).toBeFocused();

  await launch.click();
  await tutorial.getByRole("button", { name: "Next" }).click();
  await tutorial.getByRole("button", { name: "Next" }).click();
  await expect(tutorial.getByRole("heading", { name: "Review the findings" })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("tutorial-mobile.png") });
  await tutorial.getByRole("button", { name: "Try Example" }).click();
  await expect(tutorial).toBeHidden();
  const runCheck = page.getByRole("button", { name: "Run Check" });
  await expect(runCheck).toBeEnabled();
  const files = await page.locator(".slot-filename").allTextContents();
  expect(files).toHaveLength(2);

  await runCheck.click();
  await expect(page.locator(".status-card h2")).toHaveText(/REVIEW REQUIRED|FAIL/, {
    timeout: 60000,
  });
  await launch.click();
  await tutorial.getByRole("button", { name: "Next" }).click();
  await tutorial.getByRole("button", { name: "Next" }).click();
  await expect(tutorial.getByRole("button", { name: "Try Example" })).toHaveCount(0);
  await tutorial.getByRole("button", { name: "Done" }).click();
  await expect(page.locator(".slot-filename")).toHaveText(files);
  await expect(page.locator(".status-card h2")).toHaveText(/REVIEW REQUIRED|FAIL/);

  await page.getByRole("link", { name: /Production Studio/ }).click();
  await expect(page.getByText("© 2026 Built By Magnus", { exact: true })).toBeVisible();
});
