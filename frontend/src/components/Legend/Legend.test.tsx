import { render, screen } from "@testing-library/react";
import Legend from "./Legend";

// Manually define rangeColors in the test
const rangeColors = [
  { range: "0-10", color: "rgb(41, 187, 234)" },
  { range: "10-20", color: "rgb(24, 209, 211)" },
  { range: "20-30", color: "rgb(45, 239, 159)" },
  { range: "30-40", color: "rgb(114, 254, 96)" },
  { range: "40-50", color: "rgb(177, 248, 56)" },
  { range: "50-60", color: "rgb(224, 221, 55)" },
  { range: "60-70", color: "rgb(251, 181, 55)" },
  { range: "70-80", color: "rgb(250, 126, 33)" },
  { range: "80-90", color: "rgb(242, 97, 21)" },
  { range: "90-100", color: "rgb(223, 63, 9)" },
  { range: "100-110", color: "rgb(196, 37, 3)" },
  { range: "110-120", color: "rgb(165, 20, 1)" },
  { range: "120-130", color: "rgb(122, 4, 3)" },
];

const renderLegend = (text: React.ReactNode) => render(<Legend text={text} />);

describe("Legend", () => {
  test("renders the correct number of legend items", () => {
    renderLegend("Some text");

    // Check if the number of legend items corresponds to the `rangeColors` array
    const legendItems = screen.getAllByTestId(/^color-box-/);
    expect(legendItems).toHaveLength(rangeColors.length); // Length of the array
  });

  test("renders legend items with correct color and range", () => {
    renderLegend("Some text");

    rangeColors.forEach((item, index) => {
      // Check that the color box is rendered with the correct background color
      const colorBox = screen.getByTestId(`color-box-${index}`);
      expect(colorBox).toHaveStyle(`background-color: ${item.color}`);

      // Check that the range is rendered correctly
      const rangeText = screen.getByText(item.range);
      expect(rangeText).toBeInTheDocument();
    });
  });

  test("renders the passed text prop", () => {
    const testText = "Test text here";
    renderLegend(testText);

    // Check if the passed text is rendered
    const legendText = screen.getByText(testText);
    expect(legendText).toBeInTheDocument();
  });
});
