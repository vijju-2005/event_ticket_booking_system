import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import App from "../App";
import { AuthProvider } from "../context/AuthContext";

describe("application routes", () => {
  beforeEach(() => localStorage.clear());

  it("redirects unauthenticated users away from protected bookings", () => {
    render(
      <MemoryRouter initialEntries={["/bookings"]}>
        <AuthProvider><App /></AuthProvider>
      </MemoryRouter>
    );
    expect(screen.getAllByText(/login/i).length).toBeGreaterThan(0);
  });
});
