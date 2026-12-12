import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { EventCard } from "../components/EventCard";

describe("EventCard", () => {
  it("renders event details and a booking link", () => {
    render(
      <MemoryRouter>
        <EventCard event={{
          _id: "1", title: "Live Concert", description: "A concert", eventCode: "CONCERT-1",
          category: "Music", venue: "Arena", city: "Hyderabad",
          eventDate: "2027-01-01T18:00:00.000Z", startTime: "18:00", endTime: "21:00",
          ticketPrice: 750, totalSeats: 100, availableSeats: 40
        }} />
      </MemoryRouter>
    );
    expect(screen.getByText("Live Concert")).toBeInTheDocument();
    expect(screen.getByText("Hyderabad · Arena")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View event" })).toHaveAttribute("href", "/events/1");
  });
});
