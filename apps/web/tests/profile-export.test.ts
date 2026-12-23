import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { api } from "../lib/api";

vi.mock("../lib/dev-session", () => ({
  currentUserId: async () => "dummy-owner",
  authorization: () => ({ Authorization: "Bearer dummy-owner" }),
}));

const fetchMock = vi.fn();
beforeEach(() => vi.stubGlobal("fetch", fetchMock));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

describe("profile export", () => {
  it("authenticates the request and returns the archive bytes", async () => {
    fetchMock.mockResolvedValue(new Response("dummy archive", {
      headers: { "Content-Type": "application/zip" },
    }));

    const blob = await api.exportProfile();

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toMatch(/\/profile\/export$/);
    expect(init).toMatchObject({
      method: "POST",
      headers: { Authorization: "Bearer dummy-owner" },
      credentials: "include",
      cache: "no-store",
    });
    expect(await blob.text()).toBe("dummy archive");
  });

  it.each([401, 404, 500])("rejects HTTP %i instead of downloading the error body", async (status) => {
    const response = new Response("private server detail", { status });
    const blob = vi.spyOn(response, "blob");
    fetchMock.mockResolvedValue(response);

    await expect(api.exportProfile()).rejects.toMatchObject({
      name: "ApiError", status, code: "export_failed",
    });
    expect(blob).not.toHaveBeenCalled();
  });

  it("propagates a network failure for the form to display", async () => {
    const failure = new TypeError("Network unavailable");
    fetchMock.mockRejectedValue(failure);
    await expect(api.exportProfile()).rejects.toBe(failure);
  });
});
