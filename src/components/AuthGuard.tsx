"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAppSelector } from "@/store/hooks";
import { selectAccessToken, selectRefreshToken } from "@/store/selectors/authSelectors";

const LOGIN_PATH = "/login";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const accessToken = useAppSelector(selectAccessToken);
  const refreshToken = useAppSelector(selectRefreshToken);

  const hasAnyToken = Boolean(accessToken || refreshToken);
  const isLoginPage = pathname === LOGIN_PATH;

  useEffect(() => {
    if (isLoginPage) {
      if (hasAnyToken) router.replace("/");
      return;
    }
    if (!hasAnyToken) router.replace(LOGIN_PATH);
  }, [isLoginPage, hasAnyToken, router]);

  if (!isLoginPage && !hasAnyToken) {
    return null;
  }

  if (isLoginPage && hasAnyToken) {
    return null;
  }

  return <>{children}</>;
}
