import { fireEvent, render, screen } from "@testing-library/react";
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
    expect(screen.getAllByText(/log in|login/i).length).toBeGreaterThan(0);
  });

  it("shows login validation below each required field", () => {
    render(
      <MemoryRouter initialEntries={["/login"]}>
        <AuthProvider><App /></AuthProvider>
      </MemoryRouter>
    );
    fireEvent.click(screen.getAllByRole("button", { name: "Log in" })[1]);
    expect(screen.getByText("Please enter your email address.")).toBeInTheDocument();
    expect(screen.getByText("Please enter your password.")).toBeInTheDocument();
  });
});
