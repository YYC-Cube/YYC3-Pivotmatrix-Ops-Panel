/**
 * @file: authClient.test.ts
 * @description: 自研认证客户端测试（本地 Mock 模式）
 * @author: YanYuCloudCube Team
 * @version: v1.1.0
 * @created: 2026-11-10
 * @updated: 2026-11-10
 * @status: active
 * @tags: [test],[auth]
 */

// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type AuthModule = typeof import("../lib/authClient");

const ADMIN_EMAIL = "admin@cloudpivot.local";
const ADMIN_PASSWORD = "test-password-123";

let mod: AuthModule;

beforeEach(async () => {
  localStorage.clear();
  vi.stubEnv("VITE_MOCK_ADMIN_PASSWORD", ADMIN_PASSWORD);
  vi.stubEnv("VITE_AUTH_MODE", "local");
  vi.resetModules();
  mod = await import("../lib/authClient");
});

afterEach(() => {
  vi.unstubAllEnvs();
  localStorage.clear();
});

describe("authClient (local mode)", () => {
  it("默认使用本地 Mock 模式", () => {
    expect(mod.AUTH_MODE).toBe("local");
  });

  it("凭证正确时返回会话并落库", async () => {
    const { data, error } = await mod.auth.signInWithPassword({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
    });

    expect(error).toBeNull();
    expect(data?.user.email).toBe(ADMIN_EMAIL);
    expect(data?.user.role).toBe("admin");

    const stored = await mod.auth.getSession();
    expect(stored.data.session?.token).toContain("local_token_");
  });

  it("凭证错误时返回结构化错误", async () => {
    const { data, error } = await mod.auth.signInWithPassword({
      email: ADMIN_EMAIL,
      password: "wrong-password",
    });

    expect(data).toBeNull();
    expect(error?.message).toContain("邮箱或密码");
  });

  it("未配置口令时使用演示默认口令", async () => {
    const { data, error } = await mod.auth.signInWithPassword({
      email: "dev@cloudpivot.local",
      password: "dev123",
    });

    expect(error).toBeNull();
    expect(data?.user.role).toBe("developer");
  });

  it("错误口令仍被拒绝", async () => {
    const { data } = await mod.auth.signInWithPassword({
      email: "dev@cloudpivot.local",
      password: "any-password",
    });

    expect(data).toBeNull();
  });

  it("会话过期后自动清理", async () => {
    const { data } = await mod.auth.signInWithPassword({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
    });
    const session = data!.session;
    localStorage.setItem(
      "yyc3_session",
      JSON.stringify({ ...session, expiresAt: Date.now() - 1000 }),
    );

    const { data: restored } = await mod.auth.getSession();
    expect(restored.session).toBeNull();
    expect(localStorage.getItem("yyc3_session")).toBeNull();
  });

  it("登出后清空会话与幽灵标记", async () => {
    await mod.auth.signInWithPassword({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
    mod.ghostSignIn();
    expect(mod.isGhostMode()).toBe(true);

    await mod.auth.signOut();

    const { data } = await mod.auth.getSession();
    expect(data.session).toBeNull();
    expect(mod.isGhostMode()).toBe(false);
  });

  it("Ghost Mode 生成 admin 级会话", () => {
    expect(mod.GHOST_AVAILABLE).toBe(true);
    const session = mod.ghostSignIn();
    expect(session).not.toBeNull();
    expect(session?.user.role).toBe("admin");
    expect(session?.token.startsWith("ghost_")).toBe(true);
    expect(mod.isGhostMode()).toBe(true);
  });

  it("VITE_ENABLE_GHOST_MODE=false 时禁用 Ghost Mode", async () => {
    vi.stubEnv("VITE_ENABLE_GHOST_MODE", "false");
    vi.resetModules();
    const disabled = await import("../lib/authClient");

    expect(disabled.GHOST_AVAILABLE).toBe(false);
    expect(disabled.ghostSignIn()).toBeNull();
    expect(disabled.isGhostMode()).toBe(false);
  });
});

describe("authClient (server mode)", () => {
  it("server 模式下一律禁用 Ghost Mode", async () => {
    vi.stubEnv("VITE_AUTH_MODE", "server");
    vi.resetModules();
    const server = await import("../lib/authClient");

    expect(server.AUTH_MODE).toBe("server");
    expect(server.GHOST_AVAILABLE).toBe(false);
    expect(server.ghostSignIn()).toBeNull();
  });
});
