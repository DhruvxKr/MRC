import os
import pandas as pd
import numpy as np
from scipy.interpolate import LinearNDInterpolator
import rasterio
from rasterio.transform import from_origin
import boto3
from dotenv import load_dotenv
import geopandas as gpd
from rasterio import features
 
load_dotenv()
 
 
def preprocess_and_save_raster(data, resolution, output_path):
   
    try:
        is_valid, result = validate_dataframe(data)
        if not is_valid:
            raise ValueError("Validation failed with the following errors: " + ", ".join(result))
        else:

 
            latitude = data['center_lat'].values
            longitude = data['center_lng'].values
            noise = data['Total_noise'].values
 
            # Combine into a points array
            points = np.column_stack((longitude, latitude, noise))  
 
            if len(points) < 3:
                raise ValueError("At least 3 points are required for interpolation.")
 
            # Step 2: Define raster grid
            x_min, x_max = longitude.min(), longitude.max()
            y_min, y_max = latitude.min(), latitude.max()
 
            x_grid = np.arange(x_min, x_max + resolution, resolution)
            y_grid = np.arange(y_min, y_max + resolution, resolution)
            xi, yi = np.meshgrid(x_grid, y_grid)
 
            # Step 3: Interpolate using LinearNDInterpolator
            interpolator = LinearNDInterpolator(points[:, :2], noise)
            zi = interpolator(xi, yi)
 
            if zi is None:
                raise ValueError("Interpolation failed. Check input data for degenerate configurations.")
 
            zi_flipped = np.flipud(zi)
 
            # Step 4: Rasterize original data points into a grid
            original_points_grid = np.full(zi_flipped.shape, np.nan, dtype="float32")
            transform = from_origin(x_min, y_max, resolution, resolution)
 
            for lon, lat, val in points:
                col, row = ~transform * (lon, lat)
                row, col = int(row), int(col)
                if 0 <= row < original_points_grid.shape[0] and 0 <= col < original_points_grid.shape[1]:
                    original_points_grid[row, col] = val
 
          # Step 5: Apply land mask
            land_geojson = "src/Data/World_Continents/Asia_Land.geojson"  
            shape = zi_flipped.shape

            land = gpd.read_file(land_geojson)
            land = land.to_crs("EPSG:4326")  
            land_mask = features.rasterize(
                [(geom, 1) for geom in land.geometry],
                out_shape=shape,
                transform=transform,
                fill=0,
                dtype=np.uint8
            )
            zi_flipped = np.where(land_mask == 1, -9999, zi_flipped)

            # Step 6: Save both datasets in a single TIFF file locally
            with rasterio.open(
                output_path,
                "w",
                driver="GTiff",
                height=zi_flipped.shape[0],
                width=zi_flipped.shape[1],
                count=2,  
                dtype="float32",
                crs="EPSG:4326",
                transform=transform,
            ) as dst:
                dst.write(zi_flipped, 1)  
                dst.write(original_points_grid, 2)
                dst.set_band_description(1, "Interpolated Noise Data")
                dst.set_band_description(2, "Original Data Points")
 
            # Step 6: Upload the file to S3
            s3_bucket_name = os.getenv("S3_BUCKET_NAME")
            # s3_object_key = os.getenv("S3_OBJECT_KEY")
            s3_folder = os.getenv("S3_FOLDER")
            file_name = output_path
 
             # Define full object key
            s3_object_key = f"{s3_folder}{file_name}"
 
            s3_client = boto3.client(
                's3',
                aws_access_key_id=os.getenv("AWS_ACCESS_KEY_ID"),
                aws_secret_access_key=os.getenv("AWS_SECRET_ACCESS_KEY"),
                region_name=os.getenv("AWS_REGION"),
            )
            try:
                s3_client.upload_file(output_path, s3_bucket_name, s3_object_key)
                os.remove(output_path)
            except Exception as upload_error:
                raise ValueError(f"Error during file upload: {upload_error}")
                
           
 
    except Exception as e:
        raise ValueError(f"Error during processing: {e}")
 
def validate_dataframe(df):
    errors = []
 
    #  Check required columns
    required_columns = ['center_lat', 'center_lng', 'Total_noise']
    missing_columns = [col for col in required_columns if col not in df.columns]
    if missing_columns:
        errors.append(f"Missing required columns: {missing_columns}")
        return False, errors
   
    for col in required_columns:
        if df[col].dtype != 'float64':
            errors.append(f"Column '{col}' has incorrect type. Expected: 'float64', Got: {df[col].dtype}")
        if df[col].isnull().any():
            errors.append(f"Column '{col}' contains missing values.")    
        if col == 'center_lat' and not df[col].between(-90, 90).all():
            errors.append("Column 'center_lat' contains values outside the valid range (-90 to 90).")
        if col == 'center_lng' and not df[col].between(-180, 180).all():
            errors.append("Column 'center_lng' contains values outside the valid range (-180 to 180).")
        if col == 'Total_noise' and (df[col] < 0).any():
            errors.append("Column 'Total_noise' contains negative values, which are invalid.")
 
    #  Check for duplicates
    if df.duplicated().any():
        errors.append("Duplicate rows detected in the DataFrame.")
 
    #  ensure no invalid lat/lng combinations
    if not df[(df['center_lat'] == 0) & (df['center_lng'] == 0)].empty:
        errors.append("Found rows with invalid lat/lng coordinates (0, 0).")
 
    # Return validation results
    if errors:
        return False, errors
    return True, "Data validated"
