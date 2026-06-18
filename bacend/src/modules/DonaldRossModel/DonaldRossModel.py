import numpy as np
def calculateShipNoise(f, ls, v):
    """
    This function calculates the ship noise.

    Parameters:
    - f: Frequency in Hz.
    - ls: Length of the ship in meters.
    - v: Speed of the ship in knots.

    Returns:
    - noise: The calculated ship noise level.

     Raises:
    - ValueError: If any parameter is less than or equal to zero.
    """

    # Input validation
    if f <= 0:
        raise ValueError("Frequency (f) must be greater than 0.")
    if ls <= 0:
        raise ValueError("Ship length (ls) must be greater than 0.")
    if v <= 0:
        raise ValueError("Ship speed (v) must be greater than 0.")
    
    # length from meters to feet
    ls_ft = ls * 3.28084

    # value of df
    if 0.00 <= f <= 28.40:
        df = 8.1
    elif 28.40 < f <= 191.6:
        df = 22.3 - 9.77 * np.log10(f)
    else:
        df = 0

    # value of dl
    dl = np.pow(ls_ft, 1.15) / 3643.0

    # value of Lso(f)
    if f < 500:
        Lso_f = -10 * np.log10(
            np.pow(10, -1.06 * np.log10(f) - 14.34) + np.pow(10, 3.32 * np.log10(f) - 21.425)
        )
    else:
        Lso_f = 173.2 - 18.0 * np.log10(f)

    # RANDI equation
    noise = Lso_f + 60 * np.log10(v / 12) + 20 * np.log10(ls_ft / 300) + df * dl + 3.0
    
    return round(noise, 2)