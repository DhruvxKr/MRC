import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import Header from "./Header";
import { signOut } from "aws-amplify/auth";


jest.mock("aws-amplify/auth", () => ({
  signOut: jest.fn().mockResolvedValue(undefined),
}));


jest.mock("next/router", () => {
  const pushMock = jest.fn();
  return {
    useRouter: () => ({
      pathname: "/",
      push: pushMock, // Mock push function to avoid errors
      query: {},
    }),
    __esModule: true,
  };
});

describe("Header Component", () => {
  it("renders the header correctly", () => {
    render(<Header />);
    const logoElement = screen.getByAltText("logo");
    const headingElement = screen.getByText("Shipping Radiated Noise Mapping");

    expect(logoElement).toBeInTheDocument();
    expect(headingElement).toBeInTheDocument();
  });

  it("renders the Logout button", () => {
    render(<Header />);
    const logoutButton = screen.getByText("Logout");
    expect(logoutButton).toBeInTheDocument();
  });

  it("calls signOut when Logout button is clicked", async () => {
    render(<Header />);
    fireEvent.click(screen.getByText("Logout"));

    await waitFor(() => expect(signOut).toHaveBeenCalled());
  });

  it("redirects to '/' after logout", async () => {
    render(<Header />);
    fireEvent.click(screen.getByText("Logout"));

    await waitFor(() => {
      const { useRouter } = require("next/router");
      expect(useRouter().push).toHaveBeenCalledWith("/");
    });
  });
});
