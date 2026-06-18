import unittest
from unittest.mock import patch, MagicMock
import pandas as pd
import json
from io import StringIO
import sys
sys.path.append('src/modules')
from AisApiCall import AisApi

# ---------------------------Test Cases--------------------------------------
class TestAisApi(unittest.TestCase):
    
    @patch('requests.post')
    def test_AisApiCall(self, mock_post):
        # Sample mocked API response
        mock_response = {
            'data': {
                'vessels': {
                    'nodes': [{
                        'staticData': {
                            'name': 'Vessel A',
                            'mmsi': '123456789',
                            'shipType': 'Cargo',
                            'dimensions': {
                                'width': 20,
                                'length': 100
                            }
                        },
                        'lastPositionUpdate': {
                            'latitude': 34.0,
                            'longitude': -120.0,
                            'speed': 10,
                            'navigationalStatus': 'Underway',
                            'updateTimestamp': '2023-10-06T10:00:00Z'
                        },
                        'currentVoyage': {
                            'draught': 5.5
                        }
                    }]
                }
            }
        }
        
        # Mock the response
        mock_post.return_value = MagicMock(status_code=200, json=lambda: mock_response)
        
        # Call the function and check if the returned DataFrame has expected structure
        result_df = AisApi.AisApiCall()
        
        expected_columns = ["Name", "MMSI", "Timestamp", "ShipType", "Width", "Length", "Latitude", "Longitude", "Speed", "NavigationalStatus", "Draught"]
        self.assertEqual(list(result_df.columns), expected_columns)
        

    def setUp(self):
        # Sample JSON data
        self.json_data = {
            "data": {
                "vessels": {
                    "nodes": [
                        {
                            "staticData": {
                                "name": "Vessel 1",
                                "mmsi": "123456789",
                                "shipType": "Cargo",
                                "dimensions": {
                                    "width": 30,
                                    "length": 200
                                }
                            },
                            "lastPositionUpdate": {
                                "updateTimestamp": "2024-10-15T12:00:00Z",
                                "latitude": 45.0,
                                "longitude": -122.0,
                                "speed": 12.5,
                                "navigationalStatus": "Underway"
                            },
                            "currentVoyage": {
                                "draught": 9.5
                            }
                        }
                    ]
                }
            }
        }
        
        # Sample CSV data
        self.csv_data = StringIO("""staticData.name,staticData.mmsi,lastPositionUpdate.updateTimestamp,staticData.shipType,staticData.dimensions.width,staticData.dimensions.length,lastPositionUpdate.latitude,lastPositionUpdate.longitude,lastPositionUpdate.speed,lastPositionUpdate.navigationalStatus,currentVoyage.draught
                                 Vessel 2,987654321,2024-10-15T12:30:00Z,Tanker,25,150,40.0,-120.0,13.0,At anchor,8.0
                                 """)
        self.csv_df = pd.read_csv(self.csv_data)

    def test_json_data_formatting(self):
        # Load the JSON into the format expected by the function
        json_file = StringIO(json.dumps(self.json_data))
        result_df = AisApi.json_data_formatting(json_file)

        # Check the column names
        expected_columns = ["Name", "MMSI", "Timestamp", "ShipType", "Width", "Length", "Latitude", "Longitude", "Speed", "NavigationalStatus", "Draught"]
        self.assertListEqual(list(result_df.columns), expected_columns)
        
        # Check the content of the dataframe
        self.assertEqual(result_df.iloc[0]["Name"], "Vessel 1")
        self.assertEqual(result_df.iloc[0]["MMSI"], "123456789")
        self.assertEqual(result_df.iloc[0]["Timestamp"], "2024-10-15T12:00:00Z")
        self.assertEqual(result_df.iloc[0]["ShipType"], "Cargo")
        self.assertEqual(result_df.iloc[0]["Width"], 30)
        self.assertEqual(result_df.iloc[0]["Length"], 200)
        self.assertEqual(result_df.iloc[0]["Latitude"], 45.0)
        self.assertEqual(result_df.iloc[0]["Longitude"], -122.0)
        self.assertEqual(result_df.iloc[0]["Speed"], 12.5)
        self.assertEqual(result_df.iloc[0]["NavigationalStatus"], "Underway")
        self.assertEqual(result_df.iloc[0]["Draught"], 9.5)
    
    def test_csv_data_formatting(self):
        result_df = AisApi.csv_data_formatting(self.csv_df)

        # Check the column names
        expected_columns = ["Name", "MMSI", "Timestamp", "ShipType", "Width", "Length", "Latitude", "Longitude", "Speed", "NavigationalStatus", "Draught"]
        self.assertListEqual(list(result_df.columns), expected_columns)
        
        # Check the content of the dataframe
        self.assertEqual(result_df.iloc[0]["Name"].strip(), "Vessel 2")
        self.assertEqual(result_df.iloc[0]["MMSI"], 987654321)
        self.assertEqual(result_df.iloc[0]["Timestamp"], "2024-10-15T12:30:00Z")
        self.assertEqual(result_df.iloc[0]["ShipType"], "Tanker")
        self.assertEqual(result_df.iloc[0]["Width"], 25)
        self.assertEqual(result_df.iloc[0]["Length"], 150)
        self.assertEqual(result_df.iloc[0]["Latitude"], 40.0)
        self.assertEqual(result_df.iloc[0]["Longitude"], -120.0)
        self.assertEqual(result_df.iloc[0]["Speed"], 13.0)
        self.assertEqual(result_df.iloc[0]["NavigationalStatus"], "At anchor")
        self.assertEqual(result_df.iloc[0]["Draught"], 8.0)


# ---------------------------Run the tests--------------------------------------
if __name__ == '__main__':
    unittest.main()