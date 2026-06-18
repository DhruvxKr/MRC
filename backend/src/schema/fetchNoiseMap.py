import graphene
import logging
from ..modules.NoiseLevel.NoiseLevel import NoiseLevel
from ..modules.InterpolationAndRasterImageCreator.InterpolationAndRasterImageCreator import preprocess_and_save_raster
import time

logging.basicConfig(level=logging.INFO,format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

class CoordinatesInput(graphene.InputObjectType):
    lat_long_pairs = graphene.List(graphene.List(graphene.Float), required=True)

class NoiseMapResponse(graphene.ObjectType):
    data = graphene.String()   
    error = graphene.String() 

# Query Definition
class NoiseMapQuery(graphene.ObjectType):

    noise_map = graphene.Field(
        NoiseMapResponse,
        ne_coordinates=CoordinatesInput(required=True),
        sw_coordinates=CoordinatesInput(required=True),
        h3_cell_ids=graphene.List(graphene.String, required=True),  
        frequency=graphene.Int(required=True),                    
        depth=graphene.Int(required=True)                          
    )
    
    def resolve_noise_map(self, info, ne_coordinates, sw_coordinates,h3_cell_ids,frequency,depth):
        
        try:
            if not ne_coordinates or not sw_coordinates or not h3_cell_ids or not frequency or not depth:
                logger.error(f"Missing required input parameters.")
                return NoiseMapResponse(
                    data=None,
                    error="This Request Not Responding."
                )

            
            NElat, NElon = ne_coordinates['lat_long_pairs'][0]
            SWlat, SWlon = sw_coordinates['lat_long_pairs'][0]

            SW = f"SW_{SWlat}_{SWlon}"
            NE = f"NE_{NElat}_{NElon}"
            start_time = time.time()
            # Generate noise level data
            NoiseLevel_df = NoiseLevel(h3_cell_ids, frequency, depth)

            if NoiseLevel_df.empty:
                logger.error("NoiseLevel returned Empty dataset")
                return NoiseMapResponse(
                    data=None,
                    error="This Request Not Responding."
                )

            # Generate and save raster
            try:
                preprocess_and_save_raster(NoiseLevel_df, 0.01, NE +"_"+ SW + ".tif")
            except Exception as e:
                logger.error(f"Error processing raster: {e}")
                return NoiseMapResponse(
                    data=None,
                    error="This Request is Not Responding."
                )
            Execution_Time = time.time() - start_time
            logger.info(f"Execution Time:{Execution_Time}")
            # Mock S3 URL (replace with real logic)
            s3_url = f"https://frontend-srn.s3.amazonaws.com/Noise_Raster_Data/{NE}_{SW}.tif"

            return NoiseMapResponse(data=s3_url, error=None)

        except Exception as e:
            logger.error(f"An unexpected error occurred: {e}")
            return NoiseMapResponse(
                data=None,
                error="This Request is Not Responding."
            )

schema = graphene.Schema(query=NoiseMapQuery)
