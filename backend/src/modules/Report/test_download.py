
import unittest
from unittest.mock import MagicMock
import numpy as np
from flask import Flask

from src.modules.Report.download import (
    download_all_noise_maps,
    validate_request_data,
    generate_plot_data,
    compile_pdf,
)

class TestDownload(unittest.TestCase):

    def setUp(self):
     
        self.app = Flask(__name__)
        self.app.config["TESTING"] = True
        self.app.route("/download_all_noise_maps", methods=["POST"])(download_all_noise_maps)
        self.client = self.app.test_client()

    # validate_request_data

    def test_validate_request_data_valid(self):
        data = {"received_urls": ["http://example.com/map1.tif"]}
        result = validate_request_data(data)
        self.assertEqual(result, ["http://example.com/map1.tif"])

    def test_validate_request_data_invalid(self):
        data = {"received_urls": None}
        with self.assertRaises(ValueError):
            validate_request_data(data)


    # generate_plot_data
 
    def test_generate_plot_data_numpy(self):
        mock_src = MagicMock()
        mock_src.read.return_value = np.array([[1, 2], [3, 4]])
        mock_src.bounds.left, mock_src.bounds.right = 0, 2
        mock_src.bounds.bottom, mock_src.bounds.top = 0, 2
        mock_src.nodata = None

        rgb_data, extent, used_ranges = generate_plot_data(mock_src)

        self.assertEqual(rgb_data.shape[-1], 4) 
        self.assertIsInstance(extent, tuple)
        self.assertTrue(len(used_ranges) > 0)

  
if __name__ == "__main__":
    unittest.main()
