import { RestrictCoords, boundingBox } from "../RestrictCoords/RestrictCoords";

// Test cases for RestrictCoords array
describe("RestrictCoords", () => {
  it("should have the correct number of coordinates", () => {
    expect(RestrictCoords.length).toBe(5); 
  });

  it("should contain valid latitude and longitude tuples", () => {
    RestrictCoords.forEach(coord => {
      expect(coord).toHaveLength(2); // Check if each coordinate is a tuple of two values
      const [lat, lng] = coord;
      expect(lat).toBeGreaterThanOrEqual(-90);
      expect(lat).toBeLessThanOrEqual(90);
      expect(lng).toBeGreaterThanOrEqual(-180);
      expect(lng).toBeLessThanOrEqual(180);
    });
  });
});

// Test cases for boundingBox object
describe("boundingBox", () => {
  it("should have correct properties north, south, east, and west", () => {
    expect(boundingBox).toHaveProperty("north");
    expect(boundingBox).toHaveProperty("south");
    expect(boundingBox).toHaveProperty("east");
    expect(boundingBox).toHaveProperty("west");
  });

  it("should calculate north as the maximum latitude", () => {
    const expectedNorth = Math.max(...RestrictCoords.map(coord => coord[0]));
    expect(boundingBox.north).toBeCloseTo(expectedNorth);
  });

  it("should calculate south as the minimum latitude", () => {
    const expectedSouth = Math.min(...RestrictCoords.map(coord => coord[0]));
    expect(boundingBox.south).toBeCloseTo(expectedSouth);
  });

  it("should calculate east as the maximum longitude", () => {
    const expectedEast = Math.max(...RestrictCoords.map(coord => coord[1]));
    expect(boundingBox.east).toBeCloseTo(expectedEast);
  });

  it("should calculate west as the minimum longitude", () => {
    const expectedWest = Math.min(...RestrictCoords.map(coord => coord[1]));
    expect(boundingBox.west).toBeCloseTo(expectedWest);
  });
});
