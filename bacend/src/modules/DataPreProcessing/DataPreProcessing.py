import sys
import pandas as pd
import numpy as np
sys.path.append('src/modules')
from AisApiCall import AisApi
import geopandas as gpd
from shapely.geometry import Point


def cleaner_data(raw_df):
    
    # ===========================================Drop NA for Speed,Length,Latitude and Longitude==============================================================
    cleaned_dataset_v1 = raw_df.dropna(subset=['Speed'])  
    cleaned_dataset_v1 = cleaned_dataset_v1.dropna(subset=['Length']) 
    cleaned_dataset_v1 = cleaned_dataset_v1.dropna(subset=['Latitude']) 
    cleaned_dataset_v1 = cleaned_dataset_v1.dropna(subset=['Longitude']) 
    
    #=========================================Drop coordinates lies on land=====================================================
    
    # Columns for latitude and longitude
    latitude_column = 'Latitude'  
    longitude_column = 'Longitude'   
    
    # GeoJSON file of the world's land masses
    try:
        land = gpd.read_file('src\Data\World_Continents\Asia_Land.geojson')
    
    except Exception as e:
            print(f"Error reading GeoJSON file: {e}")
            sys.exit("Terminating process due to failed GeoJSON file read.")
    
    # Land GeoDataFrame to match the CRS of the dataset (EPSG:4326)
    land = land.to_crs(epsg=4326)
    
    # GeoDataFrame from your dataset
    geometry = [Point(xy) for xy in zip(cleaned_dataset_v1[longitude_column], cleaned_dataset_v1[latitude_column])]
    geo_df = gpd.GeoDataFrame(cleaned_dataset_v1, geometry=geometry)
    
    # Coordinate reference system (CRS) to WGS84 (latitude/longitude)
    geo_df.set_crs(epsg=4326, inplace=True)
    
    # spatial join to find entries that intersect with land
    geo_df_on_land = gpd.sjoin(geo_df, land, how="inner",predicate='intersects')
    
    # Entries that do not intersect with land by comparing the indices
    cleaned_dataset_v2 = geo_df[~geo_df.index.isin(geo_df_on_land.index)]
    
    cleaned_dataset_v2 = cleaned_dataset_v2.drop(columns='geometry')
    
    #=========================================Drop Anchored Ships=====================================================
    cleaned_dataset_v3 = cleaned_dataset_v2[cleaned_dataset_v2['NavigationalStatus']!='AT_ANCHOR']
    
    #=========================================Drop Duplicate MMSI======================================================

    # Sort by 'MMSI' and then by 'Timestamp' in descending order
    df_sorted = cleaned_dataset_v3.sort_values(by=['MMSI', 'Timestamp'], ascending=[True, False])

    # Drop duplicates based on 'MMSI', keeping the row with the latest timestamp
    cleaned_dataset_v4 = df_sorted.drop_duplicates(subset='MMSI', keep='first')

    #=========================================Filling up Ship Type=====================================================
    ship_length_categories = [
    {"length_range": (0, 50), "ship_type": "Small (Fishing, Tugs, Yachts)"},
    {"length_range": (50, 150), "ship_type": "Medium (General cargo, Small bulk carriers)"},
    {"length_range": (150, 300), "ship_type": "Large (Container ships, Bulk carriers, Tankers)"},
    {"length_range": (300, np.inf), "ship_type": "Extra-large (Ultra-large container ships, VLCC)"}
    ]
    
    # Function to fill ship type based on length range
    def assign_ship_type(length):
        for category in ship_length_categories:
            if category["length_range"][0] <= length < category["length_range"][1]:
                return category["ship_type"]
        return np.nan
    
    cleaned_dataset_v4['ShipType'] = cleaned_dataset_v4.apply(
        lambda row: row['ShipType'] if pd.notna(row['ShipType']) else assign_ship_type(row['Length']),
        axis=1
    )

    #=========================================Filling up draught=====================================================

    # Ship length ranges and corresponding average draughts
    draught_distribution = [
        {"length_range": (0, 50), "avg_draught": 3.97},
        {"length_range": (50, 150), "avg_draught": 5.18},
        {"length_range": (150, 300), "avg_draught": 9.4075},
        {"length_range": (300, np.inf), "avg_draught": 13.58}
    ]
    
    # Function to assign average draught based on length range
    def assign_avg_draught(length):
        for category in draught_distribution:
            if category["length_range"][0] <= length < category["length_range"][1]:
                return category["avg_draught"]
        return np.nan
    
    cleaned_dataset_v4['Draught'] = cleaned_dataset_v4.apply(
        lambda row: row['Draught'] if pd.notna(row['Draught']) else assign_avg_draught(row['Length']),
        axis=1
    )
    #========================================= Adding up Engine Mount =====================================================
    
    cleaned_dataset_v4['Engine_Mount'] = cleaned_dataset_v4['Length'].apply(lambda x: 15 if pd.notna(x) and x >= 230 else (0 if pd.notna(x) else np.nan))
    
    return cleaned_dataset_v4
    
