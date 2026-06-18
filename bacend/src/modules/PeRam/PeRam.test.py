import unittest
import numpy as np
import logging
from PeRam import TL_calculator

logging.basicConfig(level=logging.ERROR)

class TestTLCalculator(unittest.TestCase):
    def setUp(self):
        """
        Set up sample input parameters for testing the TL_calculator function.
        """
        self.distance = 33.0
        self.ship_draught = 10.0
        self.recv_Depth = 50.0
        self.recv_dmax = 100.0
        self.recv_freq = 200.0
        self.available_sound_speeds = [
            [1535.051672], [1535.080187], [1534.906991], [1534.743237], [1534.677038],
            [1534.61057], [1534.576964], [1534.591042], [1534.384774], [1534.38846],
            [1534.372979], [1534.397002], [1534.372874], [1534.365638], [1534.499668],
            [1534.689579], [1534.929043], [1535.037309], [1535.123225], [1535.281996],
            [1535.363594]
        ]
        self.corresponding_depths = [
            0.0, 5.0, 10.0, 15.0, 20.0, 25.0, 30.0, 35.0, 40.0, 45.0, 50.0, 55.0, 60.0, 65.0,
        70.0, 75.0, 80.0, 85.0, 90.0, 95.0, 100.0
        ]
        self.shipDmax = 50.0

        # Manual TL calculation 
        self.manual_tl = 130.32183 


    def test_valid_inputs(self):
        """
        Test the TL_calculator function with valid inputs.
        """
        tloss = TL_calculator(
            self.distance,
            ship_draught=self.ship_draught,
            recv_Depth=self.recv_Depth,
            recv_dmax=self.recv_dmax,
            recv_freq=self.recv_freq,
            available_sound_speeds=self.available_sound_speeds,
            corresponding_depths=self.corresponding_depths,
            shipDmax=self.shipDmax
        )
        self.assertIsInstance(tloss, float, "TL loss should be a float.")
        self.assertGreater(tloss, 0, "TL loss should be positive for valid inputs.")

        # Compare manual TL with calculated TL
        self.assertAlmostEqual(tloss, self.manual_tl, places=0, msg="Calculated TL should match manual TL.")


    def test_manual_input(self):
        """
        Test the TL_calculator function with inputs recvlat,lng(10.875,75.375).
        """
        self.manual_tl = 101.846 
        tloss = TL_calculator(
            distance=40.0,
            ship_draught=10.0,
            recv_Depth=50.0,
            recv_dmax=100.0,
            recv_freq=200.0,
            available_sound_speeds=[
                [1541.961366], [1541.991898], [1542.152275], [1542.322738], 
                [1542.363004], [1542.525536], [1542.62714], [1543.111564], 
                [1543.141938], [1543.343278], [1543.565201], [1543.63712], 
                [1544.039869], [1544.14984]
            ],
            corresponding_depths=[
            0.0, 5.0, 10.0, 15.0, 20.0, 25.0, 30.0, 35.0, 40.0, 45.0, 50.0, 55.0, 60.0, 65.0 ],
            shipDmax=1001.0
        )
        self.assertIsInstance(tloss, float, "TL loss should be a float.")
        self.assertGreater(tloss, 0, "TL loss should be positive for valid inputs.")

        # Compare manual TL with calculated TL
        self.assertAlmostEqual(tloss, self.manual_tl, places=0, msg="Calculated TL should match manual TL.")

    def test_manual_input(self):
        """
        Test the TL_calculator function with inputs recvlat,lng(11.375,75.125).
        """
        self.manual_tl = 101.8425 
        tloss = TL_calculator(
            distance=40.0,
            ship_draught=10.0,
            recv_Depth=50.0,
            recv_dmax=100.0,
            recv_freq=100.0,
            available_sound_speeds=[
                [1541.613262], [1541.668319], [1541.733228], [1541.859985], [1541.881792], [1541.97599], [1541.972536], [1542.310958], [1542.44461], [1542.641676], [1542.9143], [1543.172261], [1543.481307]
            ],
            corresponding_depths=[
            0.0, 5.0, 10.0, 15.0, 20.0, 25.0, 30.0, 35.0, 40.0, 45.0, 50.0, 55.0, 60.0 ],
            shipDmax=1001.0
        )
        self.assertIsInstance(tloss, float, "TL loss should be a float.")
        self.assertGreater(tloss, 0, "TL loss should be positive for valid inputs.")

        # Compare manual TL with calculated TL
        self.assertAlmostEqual(tloss, self.manual_tl, places=0, msg="Calculated TL should match manual TL.")
 
    def test_empty_sound_speeds(self):
        """
        Test the TL_calculator function with an empty sound speed profile.
        """
        with self.assertLogs(level='ERROR') as log:
            TL_calculator(
                distance=self.distance,
                ship_draught=self.ship_draught,
                recv_Depth=self.recv_Depth,
                recv_dmax=self.recv_dmax,
                recv_freq=self.recv_freq,
                available_sound_speeds=[],
                corresponding_depths=self.corresponding_depths,
                shipDmax=self.shipDmax
            )
        self.assertTrue(any("Error" in message for message in log.output), "Expected error log message for test_empty_sound_speeds.")

    def test_mismatched_sound_speed_and_depth(self):
        """
        Test the TL_calculator function with mismatched depth arrays.
        """
        mismatched_depths = [0, 20] 
        with self.assertLogs(level='ERROR') as log:
            TL_calculator(
                distance=self.distance,
                ship_draught=self.ship_draught,
                recv_Depth=self.recv_Depth,
                recv_dmax=self.recv_dmax,
                recv_freq=self.recv_freq,
                available_sound_speeds=self.available_sound_speeds,
                corresponding_depths=mismatched_depths,
                shipDmax=self.shipDmax
            )
        self.assertTrue(any("Error" in message for message in log.output), "Expected error log message for mismatched_depths.")

    def test_invalid_frequency(self):
        """
        Test the TL_calculator function with a negative frequency.
        """
        invalid_frequency = -200.0  
        with self.assertLogs(level='ERROR') as log:
            TL_calculator(
                distance=self.distance,
                ship_draught=self.ship_draught,
                recv_Depth=self.recv_Depth,
                recv_dmax=self.recv_dmax,
                recv_freq=invalid_frequency,
                available_sound_speeds=self.available_sound_speeds,
                corresponding_depths=self.corresponding_depths,
                shipDmax=self.shipDmax
            )
        self.assertTrue(any("Error" in message for message in log.output), "Expected error log message for invalid_frequency.")

if __name__ == '__main__':
    unittest.main()
