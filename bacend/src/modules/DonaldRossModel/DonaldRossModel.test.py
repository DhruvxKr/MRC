import unittest
import numpy as np
from DonaldRossModel import calculateShipNoise

class TestCalculateShipNoise(unittest.TestCase):
    
    def test_calculateShipNoise(self):
        # Valid input (Cargo Vessel)
        f = 100  
        ls = 225  
        v = 11.7 
        expected_noise = 159.62 # Value of a research paper 
        result = calculateShipNoise(f, ls, v)

        # Check if the noise value is a float, is not NaN and almost equal to expected noise
        self.assertIsInstance(result, float)
        self.assertFalse(np.isnan(result))
        self.assertAlmostEqual(result, expected_noise, places=0)

        # Edge case for frequency as decimal value
        f = 28.40  
        ls = 150  
        v = 15  
        expected_noise = 173.933917 # manually calculated output
        result = calculateShipNoise(f, ls, v)
        self.assertIsInstance(result, float)
        self.assertFalse(np.isnan(result))
        self.assertAlmostEqual(result, expected_noise, places=0)

        # Test with minimal values (edge case)
        f = 1 
        ls = 100  
        v = 5 
        expected_noise=126.1040378744 #manually calculated output
        result = calculateShipNoise(f, ls, v)
        self.assertIsInstance(result, float)
        self.assertFalse(np.isnan(result))
        self.assertAlmostEqual(result, expected_noise, places=0)

        # Valid input (Container Ship )
        f = 100  
        ls = 294  
        v = 14.9 
        expected_noise = 168.59 # Value of a research paper 
        result = calculateShipNoise(f, ls, v)
        self.assertIsInstance(result, float)
        self.assertFalse(np.isnan(result))
        self.assertAlmostEqual(result, expected_noise, places=0)

if __name__ == "__main__":
    unittest.main()

