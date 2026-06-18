import { render, screen, fireEvent } from "@testing-library/react";
import SegmentedButton from "./SegmentedButton";
import { useRouter } from "next/router";

jest.mock("next/router", () => ({
  useRouter: jest.fn(),
}));

describe("SegmentedButton", () => {
  const push = jest.fn(); // Mock push function

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('initially selects "Instantaneous Noise Map" when route is "/"', () => {
    (useRouter as jest.Mock).mockReturnValue({
      pathname: "/",
      push,
    });

    render(<SegmentedButton />);

    expect(screen.getByText("Instantaneous Noise Map")).toHaveClass("selected");
    expect(screen.getByText("Cumulative Noise Map")).not.toHaveClass("selected");
  });

  test('initially selects "Cumulative Noise Map" when route is "/cumulative"', () => {
    (useRouter as jest.Mock).mockReturnValue({
      pathname: "/cumulative",
      push,
    });

    render(<SegmentedButton />);

    expect(screen.getByText("Cumulative Noise Map")).toHaveClass("selected");
    expect(screen.getByText("Instantaneous Noise Map")).not.toHaveClass("selected");
  });

  test('navigates to "/" and selects "Instantaneous Noise Map" on click', () => {
    (useRouter as jest.Mock).mockReturnValue({
      pathname: "/cumulative",
      push,
    });

    render(<SegmentedButton />);
    fireEvent.click(screen.getByText("Instantaneous Noise Map"));

    expect(push).toHaveBeenCalledWith("/");
    expect(screen.getByText("Instantaneous Noise Map")).toHaveClass("selected");
    expect(screen.getByText("Cumulative Noise Map")).not.toHaveClass("selected");
  });

  // test('navigates to "/cumulative" and selects "Cumulative Noise Map" on click', () => {
  //   (useRouter as jest.Mock).mockReturnValue({
  //     pathname: "/",
  //     push,
  //   });

  //   render(<SegmentedButton />);
  //   fireEvent.click(screen.getByText("Cumulative Noise Map"));

  //   expect(push).toHaveBeenCalledWith("/cumulative");
  //   expect(screen.getByText("Cumulative Noise Map")).toHaveClass("selected");
  //   expect(screen.getByText("Instantaneous Noise Map")).not.toHaveClass("selected");
  // });

  test("renders both options", () => {
    (useRouter as jest.Mock).mockReturnValue({
      pathname: "/",
      push,
    });

    render(<SegmentedButton />);

    expect(screen.getByText("Cumulative Noise Map")).toBeInTheDocument();
    expect(screen.getByText("Instantaneous Noise Map")).toBeInTheDocument();
  });
});
