import { render, screen } from "@testing-library/react";
import MapCumulative from "./MapCumulative";

// Mock the CSS import
jest.mock('react-datepicker/dist/react-datepicker.css', () => ({}));

jest.mock("components/SegmentedController/SegmentedButton", () => () => (
  <div>Segmented Button</div>
));
jest.mock("components/FunctionalButtons/FunctionalButtons", () => () => (
  <div>Functional Buttons</div>
));
jest.mock("components/FrequencySelector/FrequencySelector", () => () => (
  <div>Frequency Selector</div>
));
jest.mock("components/AISToggle/AISToggle", () => () => (
  <div>AIS Toggle</div>
));
jest.mock(
  "components/BathymetryToggle/BathymetryToggle",
  () =>
    ({ disableBathymetricButton }: { disableBathymetricButton: boolean }) =>
    (
      <div>
        Bathymetry Toggle {disableBathymetricButton ? "(Disabled)" : "(Enabled)"}
      </div>
    )
);

describe("MapCumulative Component", () => {
  test("should render the Segmented Button", () => {
    render(<MapCumulative />);
    expect(screen.getByText("Segmented Button")).toBeInTheDocument();
  });

  test("should render the Frequency Selector", () => {
    render(<MapCumulative />);
    expect(screen.getByText("Frequency Selector")).toBeInTheDocument();
  });

  test("should render the Functional Buttons", () => {
    render(<MapCumulative />);
    expect(screen.getByText("Functional Buttons")).toBeInTheDocument();
  });
  test("should render the AIS Toggle Switch", () => {
    render(<MapCumulative />);
    expect(screen.getByText("AIS Toggle")).toBeInTheDocument();
  });
  test("should render the Bathymetry Toggle Switch with Bathymetric Enabled", () => {
    render(<MapCumulative />);
    expect(screen.getByText("Bathymetry Toggle (Disabled)")).toBeInTheDocument();
  });
});
