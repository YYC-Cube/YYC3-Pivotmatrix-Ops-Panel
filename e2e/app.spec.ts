/**
 * @file: app.spec.ts
 * @description: 言语云枢·智能矩阵 E2E 主链路（登录 → 主面板 → 导航）
 * @author: YanYuCloudCube Team
 * @version: v2.0.0
 * @created: 2026-03-31
 * @updated: 2026-11-10
 * @status: active
 * @tags: [e2e, playwright]
 */

import { test, expect } from "@playwright/test";

const APP_TITLE = /言语云枢·智能矩阵/;

/** Ghost Mode 进入主面板：非生产构建可用，避免依赖真实账号体系 */
async function enterWithGhost(page: import("@playwright/test").Page): Promise<void> {
  await page.getByTestId("ghost-login-button").click();
  await expect(page.getByTestId("brand-name")).toBeVisible({ timeout: 15_000 });
}

test.describe("言语云枢·智能矩阵 · E2E", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("页面标题与登录表单可用", async ({ page }) => {
    await expect(page).toHaveTitle(APP_TITLE);
    await expect(page.getByTestId("login-title")).toBeVisible();
    await expect(page.getByTestId("login-email-input")).toBeVisible();
    await expect(page.getByTestId("login-password-input")).toBeVisible();
    await expect(page.getByTestId("login-submit-button")).toBeVisible();
  });

  test("错误凭证返回登录错误提示", async ({ page }) => {
    await page.getByTestId("login-email-input").fill("nobody@yyc3.local");
    await page.getByTestId("login-password-input").fill("wrong-password");
    await page.getByTestId("login-submit-button").click();
    await expect(page.getByTestId("login-error")).toBeVisible({ timeout: 10_000 });
  });

  test("Ghost Mode 可进入主面板", async ({ page }) => {
    await enterWithGhost(page);
    await expect(page.getByTestId("search-input")).toBeVisible();
    await expect(page.getByTestId("notification-badge")).toBeVisible();
  });

  test("会话持久化并支持深链路由", async ({ page }) => {
    await enterWithGhost(page);
    await page.goto("/#/settings");
    await expect(page).toHaveURL(/#\/settings/);
    await expect(page.getByTestId("login-title")).toHaveCount(0);
    await expect(page.getByTestId("brand-name")).toBeVisible();
  });

  test("移动端布局可渲染顶部栏与抽屉入口", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await enterWithGhost(page);
    await expect(page.getByTestId("brand-name")).toBeVisible();
  });
});
