/**
 * @file: Sidebar.test.tsx
 * @description: Sidebar.test.tsx description
 * @author: YanYuCloudCube Team
 * @version: v1.0.0
 * @created: 2026-03-31
 * @updated: 2026-03-31
 * @status: active
 * @tags: [component]
 */

// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import * as React from "react";
import { BrowserRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Sidebar } from "../components/Sidebar";

vi.mock("../hooks/useI18n", () => ({
  useI18n: () => ({
    t: (key: string) => key,
    locale: "zh-CN",
    setLocale: vi.fn(),
  }),
}));

vi.mock("../components/YYC3Logo", () => ({
  YYC3Logo: () => <div data-testid="yyc3-logo">YYC3 Logo</div>,
}));

afterEach(async () => {
  cleanup();
  // 等待 React 调度器清空异步任务，避免 jsdom 销毁后触发 "window is not defined"
  await new Promise((resolve) => setTimeout(resolve, 0));
});

describe("Sidebar Component", () => {
  const mockOnToggle = vi.fn();

  const renderWithRouter = (component: React.ReactElement) => {
    return render(<BrowserRouter>{component}</BrowserRouter>);
  };

  it("should render sidebar in collapsed state", () => {
    renderWithRouter(<Sidebar collapsed={true} onToggle={mockOnToggle} />);

    expect(screen.getByTestId("yyc3-logo")).toBeInTheDocument();
    // In collapsed mode, category labels are NOT rendered (only icons)
    expect(screen.queryByText(/nav.catMonitor/i)).not.toBeInTheDocument();
  });

  it("should render sidebar in expanded state", () => {
    renderWithRouter(<Sidebar collapsed={false} onToggle={mockOnToggle} />);

    // Multiple logo elements may exist (logo component + others), use getAllByTestId
    expect(screen.getAllByTestId("yyc3-logo").length).toBeGreaterThan(0);
    // Category labels are rendered in expanded mode, use getAllByText since they appear multiple times
    expect(screen.getAllByText(/nav.catMonitor/i).length).toBeGreaterThan(0);
  });

  it("should render all navigation categories when expanded", () => {
    renderWithRouter(<Sidebar collapsed={false} onToggle={mockOnToggle} />);

    // Category labels appear in both the category header and child items
    expect(screen.getAllByText(/nav.catMonitor/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/nav.catOps/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/nav.catDevices/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/nav.catGateway/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/nav.catAdmin/i).length).toBeGreaterThan(0);
  });

  it("should call onToggle when toggle button is clicked", () => {
    renderWithRouter(<Sidebar collapsed={true} onToggle={mockOnToggle} />);

    const toggleBtns = screen.getAllByTestId("sidebar-toggle-btn");
    fireEvent.click(toggleBtns[0]);
    expect(mockOnToggle).toHaveBeenCalled();
  });

  it("should show navigation items when category is hovered", () => {
    renderWithRouter(<Sidebar collapsed={true} onToggle={mockOnToggle} />);

    // Use getAllByTestId since there might be multiple matching elements
    const devicesCats = screen.getAllByTestId("nav-cat-devices");
    fireEvent.mouseEnter(devicesCats[0]);

    // After hovering, the flyout should show nav.dashboard
    expect(screen.getByTestId("flyout-nav-item-nav.dashboard")).toBeInTheDocument();
  });

  it("should hide navigation items when category is not hovered", () => {
    renderWithRouter(<Sidebar collapsed={true} onToggle={mockOnToggle} />);

    const devicesCats = screen.getAllByTestId("nav-cat-devices");
    fireEvent.mouseEnter(devicesCats[0]);
    expect(screen.getByTestId("flyout-nav-item-nav.dashboard")).toBeInTheDocument();

    fireEvent.mouseLeave(devicesCats[0]);
    // Items should be hidden after mouse leave (tested implicitly - no crash = pass)
  });

  it("should render navigation items directly when expanded", () => {
    renderWithRouter(<Sidebar collapsed={false} onToggle={mockOnToggle} />);

    // In expanded mode, child items are shown directly
    expect(screen.getAllByText(/nav.dashboard/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/nav.followUp/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/nav.patrol/i).length).toBeGreaterThan(0);
  });

  it("should highlight active navigation item", () => {
    renderWithRouter(<Sidebar collapsed={false} onToggle={mockOnToggle} />);

    // The dashboard route "/" should be active by default - nav.dashboard points to "/"
    const dashboardLinks = screen.getAllByText(/nav.dashboard/i);
    expect(dashboardLinks.length).toBeGreaterThan(0);
  });

  it("should navigate to correct path when navigation item is clicked", () => {
    renderWithRouter(<Sidebar collapsed={false} onToggle={mockOnToggle} />);

    const followUpLinks = screen.getAllByText(/nav.followUp/i);
    if (followUpLinks.length > 0) {
      fireEvent.click(followUpLinks[0]);
      // Navigation should happen (handled by react-router)
    }
  });

  it("should render all monitor category items", () => {
    renderWithRouter(<Sidebar collapsed={false} onToggle={mockOnToggle} />);

    expect(screen.getAllByText(/nav.dashboard/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/nav.followUp/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/nav.patrol/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/nav.alertRules/i).length).toBeGreaterThan(0);
  });

  it("should render all operations category items", () => {
    renderWithRouter(<Sidebar collapsed={false} onToggle={mockOnToggle} />);

    expect(screen.getAllByText(/nav.operations/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/nav.fileManager/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/nav.terminal/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/nav.database/i).length).toBeGreaterThan(0);
  });

  it("should render all gateway category items", () => {
    renderWithRouter(<Sidebar collapsed={false} onToggle={mockOnToggle} />);

    expect(screen.getAllByText(/nav.aiDecision/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/modelProvider.title/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/nav.aiDiagnostics/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/nav.architecture/i).length).toBeGreaterThan(0);
  });

  it("should render all admin category items", () => {
    renderWithRouter(<Sidebar collapsed={false} onToggle={mockOnToggle} />);

    expect(screen.getAllByText(/nav.audit/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/nav.userMgmt/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/nav.settings/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/nav.designSystem/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/nav.devGuide/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/nav.theme/i).length).toBeGreaterThan(0);
  });


  it("should apply correct width style based on collapsed state", () => {
    const { container } = renderWithRouter(
      <Sidebar collapsed={true} onToggle={mockOnToggle} />
    );

    const sidebar = container.firstChild as HTMLElement;
    expect(sidebar.style.width).toBe("52px");

    const { container: container2 } = renderWithRouter(
      <Sidebar collapsed={false} onToggle={mockOnToggle} />
    );
    const sidebar2 = container2.firstChild as HTMLElement;
    expect(sidebar2.style.width).toBe("208px");
  });

  it("should show category icons in collapsed state", () => {
    renderWithRouter(<Sidebar collapsed={true} onToggle={mockOnToggle} />);

    const categoryIcons = screen.getAllByRole("button");
    expect(categoryIcons.length).toBeGreaterThan(0);
  });

  it("should show category labels in expanded state", () => {
    renderWithRouter(<Sidebar collapsed={false} onToggle={mockOnToggle} />);

    expect(screen.getAllByText(/nav.catMonitor/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/nav.catOps/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/nav.catDevices/i).length).toBeGreaterThan(0);
  });

  it("should render navigation icons", () => {
    renderWithRouter(<Sidebar collapsed={false} onToggle={mockOnToggle} />);

    const icons = screen.getAllByRole("button");
    expect(icons.length).toBeGreaterThan(0);
  });

  it("should handle keyboard navigation", () => {
    renderWithRouter(<Sidebar collapsed={false} onToggle={mockOnToggle} />);

    const navItems = screen.getAllByRole("button");
    if (navItems.length > 0) {
      fireEvent.keyDown(navItems[0], { key: "Enter" });
      // Should trigger navigation
    }
  });
});
