"use client";

import { useEffect, useState } from "react";
import { buildGmailComposeUrl } from "@/lib/format";

interface EmailActionLinkProps {
  email: string;
  subject?: string;
  className?: string;
  children?: React.ReactNode;
}

/**
 * Opens Gmail web compose in a new tab on desktop, while keeping native `mailto:` on mobile.
 */
export function EmailActionLink({
  email,
  subject,
  className,
  children,
}: EmailActionLinkProps) {
  const cleanEmail = email.trim();
  const [isMobileDevice, setIsMobileDevice] = useState(false);

  useEffect(() => {
    const mobileUa = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    const coarseSmallViewport =
      window.matchMedia("(max-width: 767px)").matches &&
      window.matchMedia("(pointer: coarse)").matches;
    setIsMobileDevice(mobileUa || coarseSmallViewport);
  }, []);

  if (!cleanEmail) return null;

  const desktopHref = buildGmailComposeUrl(cleanEmail, subject);
  const href = isMobileDevice ? `mailto:${cleanEmail}` : desktopHref;

  return (
    <a
      href={href}
      target={isMobileDevice ? undefined : "_blank"}
      rel={isMobileDevice ? undefined : "noopener noreferrer"}
      className={className}
    >
      {children ?? cleanEmail}
    </a>
  );
}
