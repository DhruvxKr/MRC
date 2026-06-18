import h3

def findShipArea(h3_index_resolution_5):

    # Validate that the input H3 index is at resolution 5
    if h3.get_resolution(h3_index_resolution_5) != 5:
        raise ValueError("Input H3 index must be at resolution 5.")
    
    # latitude/longitude (center point)
    center_lat, center_lng = h3.cell_to_latlng(h3_index_resolution_5)

    # indices at resolution 3 around the center
    resolution_3_indices = h3.grid_disk(h3.latlng_to_cell(center_lat, center_lng, 3), 2)  # Range of H3 indices at resolution 3 
    # Range set to 2 due to cencter-to-center distance of H3 Indix is ~102 km at resolution 3, so this covers up to ~204 km from the center 
    
    return resolution_3_indices
