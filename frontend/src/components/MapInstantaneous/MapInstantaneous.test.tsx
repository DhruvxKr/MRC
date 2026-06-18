import { render, screen } from "@testing-library/react";
import MapInstantaneous from "./MapInstantaneous";

// Mocking the components
jest.mock("components/SegmentedController/SegmentedButton", () => () => (
  <div>Segmented Button</div>
));
jest.mock("components/FunctionalButtons/FunctionalButtons", () => () => (
  <div>Functional Buttons</div>
));
jest.mock("components/FrequencySelector/FrequencySelector", () => () => (
  <div>Frequency Selector</div>
));
jest.mock("components/DepthSelect/DepthSelect", () => ({ setLegendVisible }: { setLegendVisible: (val: boolean) => void }) => {
  setLegendVisible(true);
  return <div>Depth Select</div>;
});
jest.mock("components/AvailableAreaGrid/AvailableAreaGrid", () => () => (
  <div>Available Area Grid</div>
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
jest.mock("components/Legend/Legend", () => ({ text }: { text: React.ReactNode }) => (
  <div>Legend Component {text}</div>
));

describe("MapInstantaneous Component", () => {
  test("should render the Segmented Button", () => {
    render(<MapInstantaneous />);
    expect(screen.getByText("Segmented Button")).toBeInTheDocument();
  });

  test("should render the Frequency Selector", () => {
    render(<MapInstantaneous />);
    expect(screen.getByText("Frequency Selector")).toBeInTheDocument();
  });

  test("should render the Depth Select", () => {
    render(<MapInstantaneous />);
    expect(screen.getByText("Depth Select")).toBeInTheDocument();
  });

  test("should render the Functional Buttons", () => {
    render(<MapInstantaneous />);
    expect(screen.getByText("Functional Buttons")).toBeInTheDocument();
  });

  test("should render the Available Area Grid", () => {
    render(<MapInstantaneous />);
    expect(screen.getByText("Available Area Grid")).toBeInTheDocument();
  });
  test("should render the AIS Toggle Switch", () => {
    render(<MapInstantaneous />);
    expect(screen.getByText("AIS Toggle")).toBeInTheDocument();
  });
  test("should render the Bathymetry Toggle Switch with Bathymetric Enabled", () => {
    render(<MapInstantaneous />);
    expect(screen.getByText("Bathymetry Toggle (Enabled)")).toBeInTheDocument();
  });
  test("should render the Legend when legendVisible is true", () => {
    render(<MapInstantaneous />);
    expect(screen.getByText(/Legend Component/)).toBeInTheDocument();
    expect(screen.getByText(/Noise in dB/)).toBeInTheDocument(); 
  });
});
