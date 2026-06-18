import unittest
import pandas as pd
import numpy as np
import geopandas as gpd
from shapely.geometry import Point
from unittest.mock import patch
import sys
sys.path.append('src/modules')
from DataPreProcessing import cleaner_data

class TestCleanerData(unittest.TestCase):

    def setUp(self):
            
        # Sample data to be used for testing
        self.raw_data = pd.DataFrame({
        'MMSI': [123456789, 987654321, 192837465, 111222333, 987654322, 555666777, 888999111, 945654322, 555666546, 111222333,111111111, 222222222, 333333333],
        'Speed': [10.0, 15.0, 12.0, 0.0, 20.0, 5.0, 18.0, 12.0, 7.0, 9.0,5.0, None, 12.0],  # One stationary ship (Speed = 0)
        'Latitude': [37.7749, 48.8566, -33.8688, 0.0, 18.22, 52.3667, -26.2041, 18.14, 16.12, 19.84,None, -100.0, 45.0],  # Valid and invalid locations
        'Longitude': [-122.4194, 2.3522, 151.2093, 0.0, 63.02, 4.8945, 28.0473, 63.85, 64.95, 67.06,50.0, None, 190.0],  # Valid and invalid locations
        'NavigationalStatus': ['UNDERWAY', 'AT_ANCHOR', 'UNDERWAY', 'UNDERWAY', 'UNDERWAY', 'UNDERWAY', 'UNDERWAY', 'UNDERWAY', 'UNDERWAY', 'UNDERWAY','UNDERWAY', 'UNDERWAY', 'UNDERWAY'],
        'Timestamp': ['2023-01-01 12:00:00', '2023-01-01 13:00:00', '2023-01-01 11:00:00', '2023-01-01 10:00:00',
                      '2023-01-01 12:30:00', '2023-01-02 08:00:00', '2023-01-02 08:30:00', '2023-01-02 08:30:00', '2023-01-02 08:30:00', '2023-01-02 08:30:00','2023-01-03 12:00:00', '2023-01-03 13:00:00', '2023-01-03 14:00:00'],
        'Length': [40, 230, 120, 150, 230, 50, 20, 30, 100, 343,None, 150, 80],  # Diverse lengths for different ship types
        'ShipType': [np.nan, 'Large', np.nan, np.nan, np.nan, 'Medium', np.nan, np.nan, np.nan, np.nan,np.nan, np.nan, np.nan],  # Some missing ShipType
        'Draught': [np.nan, 9.5, np.nan, 3.0, np.nan, 5.0, np.nan, np.nan, np.nan, np.nan,np.nan, 6.0, np.nan]  # Some missing Draught
        })

            # Mock land GeoDataFrame for spatial join tests
        self.land = gpd.GeoDataFrame({
            'geometry': [Point(74.89036, 20.38165)]}, crs="EPSG:4326")
        
        # Clean the data once and store in an instance variable
        self.cleaned_data = cleaner_data(self.raw_data)

    def test_drop_na_speed(self):
        # Test if rows with NA in 'Speed' were removed
        self.assertFalse(self.cleaned_data['Speed'].isna().any())

    def test_remove_ships_on_land(self):
        # Ensure that ships with coordinates overlapping with land are removed
        self.assertEqual(len(self.cleaned_data[self.cleaned_data['Latitude'] == 20.38165]), 0)

    def test_remove_anchored_ships(self):
        # Check if ships with 'AT_ANCHOR' status are removed
        self.assertFalse((self.cleaned_data['NavigationalStatus'] == 'AT_ANCHOR').any())

    def test_drop_duplicate_mmsi(self):
        # Ensure duplicates based on MMSI are removed
        self.assertEqual(self.cleaned_data['MMSI'].duplicated().sum(), 0)

    def test_ship_type_filling(self):
        # Test if missing ship types are filled based on ship length
        self.assertIn('Small (Fishing, Tugs, Yachts)', self.cleaned_data['ShipType'].values)
        self.assertIn('Medium (General cargo, Small bulk carriers)', self.cleaned_data['ShipType'].values)
        self.assertIn('Large (Container ships, Bulk carriers, Tankers)', self.cleaned_data['ShipType'].values)
        self.assertIn('Extra-large (Ultra-large container ships, VLCC)', self.cleaned_data['ShipType'].values)
        
    def test_draught_filling(self):
        # Test if missing draught values are filled based on ship length
        self.assertFalse(self.cleaned_data['Draught'].isna().any())

    def test_engine_mount_assignment(self):
        # Test if 'Engine_Mount' is correctly assigned based on ship length
        self.assertEqual(self.cleaned_data.loc[self.cleaned_data['Length'] == 230, 'Engine_Mount'].iloc[0], 15)
        self.assertEqual(self.cleaned_data.loc[self.cleaned_data['Length'] == 100, 'Engine_Mount'].iloc[0], 0)
    
    def test_nan_length(self):
        # Ensure rows with NaN 'Length' are either removed or handled properly for ship type and draught filling
        self.assertFalse(self.cleaned_data['Length'].isna().any(), "Length should not contain NaN values after cleaning")

if __name__ == '__main__':
    unittest.main()
