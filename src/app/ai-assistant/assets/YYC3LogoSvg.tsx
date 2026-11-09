/**
 * YYC3LogoSvg.tsx
 * ================
 * YYC³ 品牌 Logo — 使用本地 PNG 图标资源
 * 自包含版本：使用项目 public/yyc3-logo-blue/ 资源
  * @file: YYC3LogoSvg.tsx
 * @description: YYC3LogoSvg.tsx · 言语云枢·智能矩阵模块
 * @author: YanYuCloudCube Team
 * @version: v1.0.0
 * @created: 2026-04-08
 * @updated: 2026-11-10
 * @status: active
 * @tags: [module]
*/

import React from "react";

const logoSrc = "/yyc3-logo-blue/android/playstore-icon.png";

interface YYC3LogoSvgProps {
  size?: number;
  className?: string;
  showText?: boolean;
  style?: React.CSSProperties;
}

export function YYC3LogoSvg({
  size = 40,
  className = "",
  showText: _showText = true,
  style,
}: YYC3LogoSvgProps) {
  return (
    <img
      src={logoSrc}
      alt="YYC³ Logo"
      width={size}
      height={size}
      className={`object-contain ${className}`}
      style={style}
      draggable={false}
    />
  );
}

export default YYC3LogoSvg;
