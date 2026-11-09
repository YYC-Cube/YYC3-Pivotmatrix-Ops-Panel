/**
 * @file: usePushNotifications.ts
 * @description: usePushNotifications Hook
 * @author: YanYuCloudCube Team
 * @version: v1.0.0
 * @created: 2026-04-08
 * @updated: 2026-04-08
 * @status: active
 * @tags: [hook]
 */

import { useState, useCallback } from "react";
import type { AlertLevel } from "../types";

export function usePushNotifications() {
  const [permission, setPermission] =
    useState<NotificationPermission>(() => {
      const isSupported = "Notification" in window;
      return isSupported ? Notification.permission : "default";
    });
  const [supported, _setSupported] = useState(() => "Notification" in window);

  const requestPermission = useCallback(async () => {
    if (!supported) {return "denied" as NotificationPermission;}
    const result = await Notification.requestPermission();
    setPermission(result);
    return result;
  }, [supported]);

  const showNotification = useCallback(
    (title: string, options: NotificationOptions = {}) => {
      if (permission !== "granted") {return null;}

      try {
        return new Notification(title, {
          icon: "/yyc3-icons/Web App/android-chrome-192.png",
          badge: "/yyc3-icons/Android/hdpi.png",
          tag: "cpim-notification",
          ...options,
        });
      } catch {
        // 通知创建失败（可能在不支持的环境中）
        return null;
      }
    },
    [permission]
  );

  /** 发送系统告警通知 */
  const sendAlert = useCallback(
    (
      level: AlertLevel,
      message: string,
      detail?: string
    ) => {
      const titles: Record<AlertLevel, string> = {
        info: "言语云枢·智能矩阵 信息",
        warning: "言语云枢·智能矩阵 告警",
        error: "言语云枢·智能矩阵 错误",
        critical: "言语云枢·智能矩阵 严重告警",
      };

      return showNotification(titles[level], {
        body: detail ? `${message}\n${detail}` : message,
        tag: `cpim-alert-${level}`,
        requireInteraction: level === "error" || level === "critical",
      });
    },
    [showNotification]
  );

  return {
    permission,
    supported,
    requestPermission,
    showNotification,
    sendAlert,
  };
}