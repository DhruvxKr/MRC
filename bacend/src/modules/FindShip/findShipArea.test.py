import unittest
import h3  
from geopy.distance import geodesic  
from unittest import mock  
from findShipArea import findShipArea  

class TestFindShipArea(unittest.TestCase):
    def setUp(self):
        # Setup initial data for the tests
        # Valid H3 index at resolution 5
        self.valid_h3_index = h3.latlng_to_cell(11.2343, 75.0040, 5)  
        self.invalid_h3_index = "invalid_h3"

    def test_valid_h3_index(self):
       # Check if the function gives exact results when input is a valid H3 index
        result = findShipArea(self.valid_h3_index)
        center_lat, center_lng = h3.cell_to_latlng(self.valid_h3_index) 

        for idx in result:
            # Make sure all returned indices are resolution 3
            self.assertEqual(h3.get_resolution(idx), 3)

    def test_radius_2(self):
        # Ensure the function returns H3 indices within radius 2 
        result = findShipArea(self.valid_h3_index)
        # Ensure that the function returns exactly 19 H3 indices
        self.assertEqual(len(result), 19)  

    def test_empty_result(self):
        # Function should handle sparse areas and return valid or empty data
        sparse_h3_index = h3.latlng_to_cell(-90, 0, 5) 
        result = findShipArea(sparse_h3_index)
        # Check if the function gives all indices in the result have resolution 3
        self.assertTrue(all(h3.get_resolution(idx) == 3 for idx in result))

    def test_invalid_h3_index(self):
        # Check if it breaks properly with bad input
        with self.assertRaises(Exception):
            findShipArea(self.invalid_h3_index)

    def test_resolution_5_input(self):
        # Make sure it fails if input is not resolution 5.
        invalid_resolution_h3 = h3.latlng_to_cell(37.7749, -122.4194, 6)
        with self.assertRaises(ValueError):
            findShipArea(invalid_resolution_h3)

if __name__ == "__main__":
    unittest.main()  
