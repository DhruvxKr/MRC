import sys
sys.path.append('src/modules')

from DonaldRossModel import DonaldRossModel
from PeRam import PeRam
from FindShip import findShipArea

import numpy as np
import pandas as pd
import json
import h3
import haversine
import os
import logging
import multiprocessing as mp
from tqdm import tqdm

# Set up logging
logging.basicConfig(level=logging.INFO,format="%(asctime)s - %(levelname)s - %(message)s")  # Change to DEBUG for more details
logger = logging.getLogger(__name__)

def Totalnoise(receiver_lat, receiver_lon, freq, Depth, Dmax, filtered_ships_df, available_sound_speeds, corresponding_depths):
    """
    Calculates the total noise at a receiver location based on ship-generated noise and transmission loss.
    
    Parameters:
    - receiver_lat (float): Latitude of the receiver.
    - receiver_lon (float): Longitude of the receiver.
    - freq (float): Frequency at which noise is calculated.
    - Depth (float): Depth of the receiver.
    - Dmax (float): Maximum depth of the channel.
    - filtered_ships_df (DataFrame): Filtered ship data.
    - available_sound_speeds (list): Sound speed profile at various depths.
    - corresponding_depths (list): Depths corresponding to sound speed values.
    
    Returns:
    - total_noise (float): Total noise at the receiver location.
    """
    total_noise = 0

    for index, row in filtered_ships_df.iterrows():
        try:
            # Calculate ship noise using the Donald Ross Model
            ship_Noise = DonaldRossModel.calculateShipNoise(freq, row['Length'], row['Speed'])

            logger.info(f"Processing ship at index {index}")
            sender = (row['Latitude'],row['Longitude'])
            receiver = (receiver_lat,receiver_lon)

            distance = haversine.haversine(sender, receiver)
            if distance == 0: # If distance is 0 km, then distance is assumed to be 500 m
                distance = 0.05
            
            if distance > 200 :
                logger.info("distance is greater than 200km, skipping................")
                continue

            # Calculate transmission loss (TL) using PeRam module
            TL = PeRam.TL_calculator(
                distance,
                row['Draught'],
                recv_Depth=Depth,
                recv_dmax=Dmax,
                recv_freq=freq,
                available_sound_speeds=available_sound_speeds,
                corresponding_depths=corresponding_depths,
                shipDmax=row['shipDmax']
            )

            if TL == "none":
                if distance == 0:  # If distance is 0 km, assume 500 m
                    distance = 0.05
                distance *= 1000  # Convert km to m

                TL = 20 * np.log10(distance) # TO DO : need to add absorption factor
                
             
            logger.info(f"TL====> {TL}")

            if TL > ship_Noise:
                logger.info("TL greater than ship noise, skipping...")
                continue

            # Calculate noise contribution from the ship
            Contributed_ship_Noise = ship_Noise - TL
            logger.info(f"Contributed Noise from Ship: {Contributed_ship_Noise}")

            # Aggregate total noise using logarithmic summation
            total_noise = 10 * np.log10(
                np.pow(10, (total_noise / 10)) + np.pow(10, (Contributed_ship_Noise / 10))
            )
            logger.info(f"Total Noise of Grid: {total_noise}")
            
        except Exception as e:
            logger.info(f"Error processing ship at index {index}: {e}")
            continue

    return total_noise


def process_index(args):
    """Processes a single receiver index for noise level computation."""
    Index, ship_data, Dmaxdf, Rec_Freq, Rec_Depth = args

    try:
        # Identify the surrounding ship area using H3 indexing
        ShipAreaIndices = findShipArea.findShipArea(Index)
        filtered_ships_df = ship_data[ship_data['H3Index'].isin(ShipAreaIndices)]

        if filtered_ships_df.empty:
            logger.info(f"No ships found in the vicinity of Index {Index}, skipping...")
            return None  # Skip if no ships found
        
        center_lat, center_lng = h3.cell_to_latlng(Index)
        
        # Extract Sound speed profile
        filtered_row = Dmaxdf[Dmaxdf['Rec_Index'] == Index]
        
        Dmax = filtered_row.iloc[0]['Dmax']
        available_sound_speeds = json.loads(filtered_row.iloc[0]['available_sound_speeds'])
        corresponding_depths = json.loads(filtered_row.iloc[0]['corresponding_depths'])
        
        Ships_found = len(filtered_ships_df)
        logger.info(f"Processing Index {Index}: {Ships_found} ships found")

        # Calculate total noise
        Total_noise = Totalnoise(center_lat, center_lng, Rec_Freq, Rec_Depth, Dmax, 
                                 filtered_ships_df, available_sound_speeds, corresponding_depths)

        return {
            "Index": Index,
            "center_lat": center_lat,
            "center_lng": center_lng,
            "Ships_found": Ships_found,
            "Total_noise": Total_noise
        }
    
    except Exception as e:
        logger.error(f"Error processing Index {Index}: {e}")
        return None

def NoiseLevel(Rec_Indices, Rec_Freq, Rec_Depth):
    """
    Computes noise levels for a set of receiver indices in parallel using multiprocessing.
    """
    ship_data_path = 'src/Data/AIS_Data/AIS_Cleaned_H3.csv'
    dmax_data_path = 'src/Data/Sound_Speed/H3_Dmax_updated.csv'

    if not os.path.exists(ship_data_path) or not os.path.exists(dmax_data_path):
        raise ValueError("Missing input files")

    ship_data = pd.read_csv(ship_data_path)
    Dmaxdf = pd.read_csv(dmax_data_path)

    columns = ["Index", "center_lat", "center_lng", "Ships_found", "Total_noise"]
    NoiseLevel_df = pd.DataFrame(columns=columns)

    # Create argument tuples for parallel processing
    args_list = [(Index, ship_data, Dmaxdf, Rec_Freq, Rec_Depth) for Index in Rec_Indices]

    # Use multiprocessing Pool
    num_processes = max(2, mp.cpu_count() // 2) # Number of available CPU cores
    with mp.Pool(processes=num_processes) as pool:
        results = list(tqdm(pool.imap_unordered(process_index, args_list, chunksize=2), 
                            total=len(args_list), desc="Processing Noise Levels"))

    # Filter out None values and convert to DataFrame
    results = [res for res in results if res is not None]
    if results:
        NoiseLevel_df = pd.DataFrame(results)

    return NoiseLevel_df
    
if __name__ == '__main__':
    mp.freeze_support()  # Required for Windows