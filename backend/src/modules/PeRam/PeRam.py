import pandas as pd
from haversine import haversine
import math
import numpy as np
import logging
 
np.Inf = np.inf
np.complex = complex
from pyram.PyRAM import PyRAM
 
 
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)
 
def get_sound_speed_depth(recv_lat,recv_lon):
    """
    Function to return arrays of available sound speeds and corresponding depths for given latitude and longitude.
   
    """
    csv_file = 'src\\Data\\Sound_Speed\\Sound_Speed.csv'
    df = pd.read_csv(csv_file)
 
    depth_columns = df.columns[2:].astype(float)  
 
    row = df[(df['LATITUDE'] == recv_lat) & (df['LONGITUDE'] == recv_lon)]
   
    if not row.empty:
        sound_speeds = row.iloc[0, 2:].values
        available_sound_speeds = [[float(speed)] for speed in sound_speeds if speed != 0]
        corresponding_depths = [float(depth_columns[i]) for i in range(len(depth_columns)) if sound_speeds[i] != 0]
       
        return available_sound_speeds, corresponding_depths
 
    return [], []
 
def Get_Ship_Dmax(ship_lat,ship_lon, filepath='src\\Data\\Bathymetry\\Etopo1v2.csv'):
 
    bathy_df = pd.read_csv(filepath, index_col=0)
    bathy_df.columns = bathy_df.columns.astype(float)  
    bathy_df.index = bathy_df.index.astype(float)
   
    closest_lon = bathy_df.index[(abs(bathy_df.index - ship_lon)).argmin()]
    closest_lat = bathy_df.columns[(abs(bathy_df.columns - ship_lat)).argmin()]
 
    ship_dmax = abs(bathy_df.loc[closest_lon, closest_lat])
 
    return ship_dmax
 
def prepare_parameter_bathymetry(distance,recv_dmax,shipDmax):
 
    if distance == 0: # If distance is 0 km, then distance is assumed to be 500 m
        distance = 0.05
    distance *= 1000 # km to m  
   
    receiver_dmax = recv_dmax
    rbzb = []
   
    # sender_dmax = Get_Ship_Dmax(sender_lat,sender_lon) # this is a utility function
    sender_dmax = shipDmax
   
    if sender_dmax < 20:
        sender_dmax = 20
 
    if sender_dmax > 0 and receiver_dmax > 0:
        mid_dmax = (sender_dmax + receiver_dmax)/2
 
        rbzb = [[0,sender_dmax],
                [(distance/2),mid_dmax],
                [distance,receiver_dmax]]
 
        lrgst_depth = max(sender_dmax,mid_dmax,receiver_dmax)
 
        return lrgst_depth,distance,rbzb,mid_dmax
 
 
def validate_TL_calculator_input(ship_draught, recv_Depth, recv_dmax, recv_freq, available_sound_speeds, corresponding_depths, shipDmax):
    """
    Validates the input parameters for the TL_calculator function.
 
    Raises ValueError if any input is invalid.
    """
    errors = []
       
    # Validate draught and depths
    if ship_draught <= 0:
        errors.append(f"Invalid ship draught: {ship_draught}. Must be a positive value.")
       
    if recv_Depth <= 0:
        errors.append(f"Invalid receiver depth: {recv_Depth}. Must be a positive value.")
       
    if recv_dmax <= 0:
        errors.append(f"Invalid receiver max depth: {recv_dmax}. Must be a positive value.")
       
    if shipDmax <= 0:
        errors.append(f"Invalid ship max depth: {shipDmax}. Must be a positive value.")
       
   
    # Validate frequency
    if recv_freq <= 0:
        errors.append(f"Invalid frequency: {recv_freq}. Must be a positive value.")
    # Validate available sound speeds
    if not isinstance(available_sound_speeds, (list, np.ndarray)) or len(available_sound_speeds) == 0:
        errors.append("Available sound speeds must be a non-empty list or numpy array.")
    for speed in available_sound_speeds:
        if speed[0] <= 0:  # Check if sound speed is positive
            errors.append(f"Invalid sound speed: {speed[0]}. Must be a positive value.")
 
 
    # Validate corresponding depths
    if not isinstance(corresponding_depths, (list, np.ndarray)) or len(corresponding_depths) == 0:
        errors.append("Corresponding depths must be a non-empty list or numpy array.")
    if any(depth < 0 for depth in corresponding_depths):
        errors.append("Corresponding depths must contain only non-negative values.")
   
    # Check matching lengths between sound speeds and depths
    if len(available_sound_speeds) != len(corresponding_depths):
        errors.append("Length of available sound speeds and corresponding depths must match.")
       
    if errors:
        return False, errors
    return True, "All input parameters are valid."
 
def TL_calculator(distance,ship_draught,recv_Depth,recv_dmax,recv_freq,available_sound_speeds,corresponding_depths,shipDmax):
   
    """
    freq: Frequency (Hz).
    zs: Source depth (m).
    zr: Receiver depth (m).
    z_ss: Water sound speed profile depths (m), NumPy 1D array.
    rp_ss: Water sound speed profile update ranges (m), NumPy 1D array.
    cw: Water sound speed values (m/s),
        Numpy 2D array, dimensions z_ss.size by rp_ss.size.
    z_sb: Seabed parameter profile depths (m), NumPy 1D array.
    rp_sb: Seabed parameter update ranges (m), NumPy 1D array.
    cb: Seabed sound speed values (m/s),
        NumPy 2D array, dimensions z_sb.size by rp_sb.size.
    rhob: Seabed density values (g/cm3), same dimensions as cb
    attn: Seabed attenuation values (dB/wavelength), same dimensions as cb
    rbzb: Bathymetry (m), Numpy 2D array with columns of ranges and depths
    c0: Reference sound speed (m/s). Defaults to mean of 1st profile.
    dr: Calculation range step (m). Defaults to np times the wavelength.
    dz: Calculation depth step (m). Defaults to _dzf*wavelength.
    zmplt: Maximum output depth (m). Defaults to maximum depth in rbzb.
    rmax: Maximum calculation range (m). Defaults to max in rp_ss or rp_sb.
       
    """
    try:
        is_valid, result = validate_TL_calculator_input(ship_draught, recv_Depth, recv_dmax, recv_freq, available_sound_speeds, corresponding_depths, shipDmax)
        if not is_valid:
            raise ValueError("Validation failed with the following errors: " + ", ".join(result))
        else:
 
            lrgst_depth,distance, rbzb, avg_dmax = prepare_parameter_bathymetry(distance,recv_dmax,shipDmax)
            # cw,z_ss = get_sound_speed_depth(recv_lat, recv_lon) # this is a utility function
 
            cw = available_sound_speeds
            z_ss = corresponding_depths
            ss_avg = np.mean(cw)
            z_ss[-1] = lrgst_depth
            distance = math.ceil(distance / 500.0) * 500.0
 
            logger.info(f"distance post ceil :{distance}")
 
            inputs = dict(
                freq = recv_freq,
                zs = ship_draught,          
                zr = recv_Depth,                    
                z_ss = np.array(z_ss),          
                rp_ss = np.array([0]),
                cw=np.array(cw),
                z_sb=np.array([(avg_dmax/2)]),
                rp_sb=np.array([0]),
                cb=np.array([[ss_avg],
                                ]),
                rhob=np.array([[1.771]]),
                attn=np.array([[0.26]]),
                rmax=distance,
                dr=500, # for dr and dz taken as defult values from pyram  
                dz=2,
                zmplt=z_ss[-1],
                c0=1520, # c0 is taken as average sound speed across IOR
                rbzb=np.array(rbzb)
            )
 
            pyram = PyRAM(inputs['freq'], inputs['zs'], inputs['zr'],
                          inputs['z_ss'], inputs['rp_ss'], inputs['cw'],
                          inputs['z_sb'], inputs['rp_sb'], inputs['cb'],
                          inputs['rhob'], inputs['attn'], inputs['rbzb'],
                          rmax=inputs['rmax'],dr=inputs['dr'],
                          dz=inputs['dz'],zmplt=inputs['zmplt'],
                          c0=inputs['c0'])
 
            try:
                pyram.run()
                vr_array = np.array(pyram.vr)
                tll_array = np.array(pyram.tll)
                indices = np.where(vr_array == distance)[0]
                if indices.size > 0:
                    tloss = tll_array[indices[0]] - 15
                else:
                    tloss = tll_array[-1] - 15
 
            except ZeroDivisionError:
                tloss = "none"
 
            return tloss
    except Exception as e:
        logger.error(f"Error during processing: {e}")
        tloss = "none"
        return tloss