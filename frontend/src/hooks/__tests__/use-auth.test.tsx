import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import type { ReactNode } from "react";
import { AuthProvider } from "@/context/auth-context";
import { useAuth } from "../use-auth";

function wrapper({ children }: { children: ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>;
}

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe("useAuth", () => {
  it("starts with no user and isLoading false after mount", () => {
    const { result } = renderHook(() => useAuth(), { wrapper });
    expect(result.current.user).toBeNull();
    expect(result.current.token).toBeNull();
    expect(result.current.isLoading).toBe(false);
  });

  it("login sets user and token", () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    act(() => {
      result.current.login("test-token", {
        id: "1",
        name: "Test",
        email: "test@example.com",
      });
    });

    expect(result.current.user).toEqual({
      id: "1",
      name: "Test",
      email: "test@example.com",
    });
    expect(result.current.token).toBe("test-token");
    expect(localStorage.getItem("token")).toBe("test-token");
    expect(localStorage.getItem("user")).toBe(
      JSON.stringify({ id: "1", name: "Test", email: "test@example.com" })
    );
  });

  it("logout clears user, token, and localStorage", () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    act(() => {
      result.current.login("test-token", {
        id: "1",
        name: "Test",
        email: "test@example.com",
      });
    });

    act(() => {
      result.current.logout();
    });

    expect(result.current.user).toBeNull();
    expect(result.current.token).toBeNull();
    expect(localStorage.getItem("token")).toBeNull();
    expect(localStorage.getItem("user")).toBeNull();
  });

  it("restores user from localStorage on mount", () => {
    const user = { id: "1", name: "Persisted", email: "p@example.com" };
    localStorage.setItem("token", "stored-token");
    localStorage.setItem("user", JSON.stringify(user));

    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.user).toEqual(user);
    expect(result.current.token).toBe("stored-token");
  });

  it("clears invalid JSON from localStorage gracefully", () => {
    localStorage.setItem("token", "some-token");
    localStorage.setItem("user", "not-valid-json");

    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.user).toBeNull();
    expect(result.current.token).toBeNull();
    expect(localStorage.getItem("token")).toBeNull();
  });
});
