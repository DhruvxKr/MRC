import unittest
import pandas as pd
from unittest.mock import patch
from NoiseLevel import NoiseLevel  


class TestNoiseLevel(unittest.TestCase):

    def setUp(self):
        self.h3_indices = ["856000c7fffffff"]
        self.expected_center_lat = 10.87
        self.expected_center_lng = 75.37
        self.expected_Total_noise = 75.8428
        

    @patch('FindShip.findShipArea', return_value=["mocked_index"])
    def test_NoiseLevel_manual(self, mock_findShipArea):
        """Test NoiseLevel function with a small sample input."""

        result = NoiseLevel(self.h3_indices, Rec_Freq=200, Rec_Depth=50)

        # Ensure the result is a DataFrame
        self.assertIsInstance(result, pd.DataFrame)
        self.assertEqual(len(result), len(self.h3_indices)) 

        # Check expected columns
        expected_columns = {"Index", "center_lat", "center_lng", "Ships_found", "Total_noise"}
        self.assertTrue(set(result.columns).issuperset(expected_columns))

        # Check Index values
        self.assertEqual(result.iloc[0]['Index'], "856000c7fffffff")

        # Check noise values are non-negative 
        self.assertGreaterEqual(result.iloc[0]['Total_noise'], 0)

        # Check center lat ,lng and total noise is almost equal
        self.assertAlmostEqual(result.iloc[0]['center_lat'],self.expected_center_lat,places=0)
        self.assertAlmostEqual(result.iloc[0]['center_lng'],self.expected_center_lng,places=0)
        self.assertAlmostEqual(result.iloc[0]['Total_noise'],self.expected_Total_noise,places=0)

    @patch('FindShip.findShipArea', return_value=["mocked_index"])
    
    def test_NoiseLevel_bay_of_bengal(self, mock_findShipArea):
        """Test NoiseLevel function for a region (Bay of Bengal)."""

        h3_indices = ["85856d3bfffffff", "85856d33fffffff", "85856d0ffffffff", "85856d07fffffff"]
        expected_center_lat =4.52
        expected_center_lng = 68.32
        expected_Total_noise1 = 14.2
        expected_Total_noise2 = 10.86
        expected_Total_noise3 = 23.25
        expected_Total_noise4 = 22.05


        result = NoiseLevel(h3_indices, Rec_Freq=100, Rec_Depth=20)

        self.assertIsInstance(result, pd.DataFrame)
        self.assertEqual(len(result), 4)  # Should return 4 rows

        # Validate expected columns
        self.assertTrue(set(result.columns).issuperset({"Index", "center_lat", "center_lng", "Ships_found", "Total_noise"}))

        # Validate Index and noise values
        for i, h3_id in enumerate(h3_indices):
            self.assertEqual(result.iloc[i]['Index'], h3_id)
            self.assertGreaterEqual(result.iloc[i]['Total_noise'], 0)

        # Check center lat ,lng is almost equal
        for i, h3_id in enumerate(h3_indices):
            self.assertAlmostEqual(result.iloc[i]['center_lat'],expected_center_lat,places=0)
            self.assertAlmostEqual(result.iloc[i]['center_lng'],expected_center_lng,places=0)
        # Check center Total noise is almost equal
        self.assertAlmostEqual(result.iloc[0]['Total_noise'],expected_Total_noise1,places=0)
        self.assertAlmostEqual(result.iloc[1]['Total_noise'],expected_Total_noise2,places=0)
        self.assertAlmostEqual(result.iloc[2]['Total_noise'],expected_Total_noise3,places=0)
        self.assertAlmostEqual(result.iloc[3]['Total_noise'],expected_Total_noise4,places=0)

    @patch('FindShip.findShipArea', return_value=["mocked_index"])
    def test_NoiseLevel_edge_cases(self, mock_findShipArea):
        """Test NoiseLevel function with extreme input values."""

        h3_indices = [
            "85852a97fffffff", "85852a93fffffff", "85852e77fffffff", "85852e3bfffffff",
            "85852a8bfffffff", "85852e6ffffffff", "85852a13fffffff", "85852a83fffffff",
            "85852e2ffffffff", "85852ad7fffffff", "85852e67fffffff", "85852e2bfffffff",
            "85852a9bfffffff"
        ]
        result = NoiseLevel(h3_indices, Rec_Freq=1000, Rec_Depth=250)

        self.assertIsInstance(result, pd.DataFrame)
        self.assertEqual(len(result), 13)  # Should return 13 rows

        # Validate expected columns
        self.assertTrue(set(result.columns).issuperset({"Index", "center_lat", "center_lng", "Ships_found", "Total_noise"}))

        # Validate Index and noise values
        result.set_index("Index", inplace=True)
        for i, h3_id in enumerate(h3_indices):
            self.assertTrue(h3_id in result.index)
            self.assertGreaterEqual(result.loc[h3_id]["Total_noise"], 0)

    @patch('FindShip.findShipArea', return_value=["mocked_index"])
    def test_NoiseLevel_empty_input(self, mock_findShipArea):
        """Test NoiseLevel function with an empty input list."""
        result = NoiseLevel([], Rec_Freq=500, Rec_Depth=100)

        # Ensure result is an empty DataFrame
        self.assertIsInstance(result, pd.DataFrame)
        self.assertTrue(result.empty)
        # Validate expected columns
        self.assertTrue(set(result.columns).issuperset({"Index", "center_lat", "center_lng", "Ships_found", "Total_noise"}))

        self.assertEqual(len(result), 0)

if __name__ == '__main__':
    unittest.main()
