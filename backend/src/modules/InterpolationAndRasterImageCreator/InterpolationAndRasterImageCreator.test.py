import unittest
import pandas as pd
from unittest.mock import patch, MagicMock
from InterpolationAndRasterImageCreator import preprocess_and_save_raster, validate_dataframe  

class TestPreprocessAndSaveRaster(unittest.TestCase):

    def setUp(self):
        """Set up sample data for testing."""
        self.valid_data = pd.DataFrame({
            'center_lat': [12.971598, 13.082680, 12.295810],
            'center_lng': [77.594566, 80.270718, 76.639381],
            'Total_noise': [50.5, 60.2, 70.8]
        })
        self.invalid_data_missing_columns = pd.DataFrame({
            'center_lat': [12.9716, 13.0827],
            'center_lng': [77.5946, 80.2707]
        })


        self.invalid_data_out_of_range = pd.DataFrame({
            'center_lat': [12.971598, 200.0],
            'center_lng': [77.594566, -190.0],
            'Total_noise': [50.5, 60.2]
        })

    def test_validate_dataframe_valid(self):
        """Test validation with valid data."""
        is_valid, result = validate_dataframe(self.valid_data)
        self.assertTrue(is_valid)
        self.assertEqual(result, "Data validated")

    def test_validate_dataframe_missing_columns(self):
        """Test validation with missing columns."""
        is_valid, result = validate_dataframe(self.invalid_data_missing_columns)
        self.assertFalse(is_valid)
        self.assertIn("Missing required columns", result[0])


    def test_validate_dataframe_out_of_range(self):
        """Test validation with out-of-range values."""
        is_valid, result = validate_dataframe(self.invalid_data_out_of_range)
        self.assertFalse(is_valid)
        self.assertIn("Column 'center_lat' contains values outside the valid range", result[0])
        self.assertIn("Column 'center_lng' contains values outside the valid range", result[1])

    @patch('boto3.client')
    @patch('os.remove')
    def test_preprocess_and_save_raster(self, mock_remove, mock_boto_client):
        """Test the full function with valid input."""
        mock_s3 = MagicMock()
        mock_boto_client.return_value = mock_s3

        output_path = "output.tif"
        preprocess_and_save_raster(self.valid_data, resolution=0.01, output_path=output_path)

        # Verify S3 upload was called
        mock_s3.upload_file.assert_called_once()
         # Verify 'output.tif' is removed
        removed_files = [call.args[0] for call in mock_remove.call_args_list]
        self.assertIn(output_path, removed_files)

if __name__ == '__main__':
    unittest.main()
