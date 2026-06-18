import os
from flask import  jsonify, request, send_file
from PIL import Image
import numpy as np
import rasterio
from io import BytesIO
import requests
import matplotlib
matplotlib.use('Agg') 
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
import logging

# Set up logging
logging.basicConfig(level=logging.INFO,format="%(asctime)s - %(levelname)s - %(message)s")  # Change to DEBUG for more details
logger = logging.getLogger(__name__)

# color mapping for plotting
color_mapping = [
    { "min": 0, "max": 5, "color": "rgb(49, 175, 245)" },
    { "min": 5, "max": 10, "color": "rgb(32, 199, 223)" },
    { "min": 10, "max": 15, "color": "rgb(24, 199, 223)" },
    { "min": 15, "max": 20, "color": "rgb(24, 219, 198)" },
    { "min": 20, "max": 25, "color": "rgb(32, 234, 173)" },
    { "min": 25, "max": 30, "color": "rgb(58, 244, 144)" },
    { "min": 30, "max": 35, "color": "rgb(94, 252, 110)" },
    { "min": 35, "max": 40, "color": "rgb(133, 255, 81)" },
    { "min": 40, "max": 45, "color": "rgb(164, 252, 60)" },
    { "min": 45, "max": 50, "color": "rgb(190, 244, 52)" },
    { "min": 50, "max": 55, "color": "rgb(214, 230, 53)" },
    { "min": 55, "max": 60, "color": "rgb(234, 212, 57)" },
    { "min": 60, "max": 65, "color": "rgb(247, 192, 58)" },
    { "min": 65, "max": 70, "color": "rgb(254, 169, 51)" },
    { "min": 70, "max": 75, "color": "rgb(253, 141, 39)" },
    { "min": 75, "max": 80, "color": "rgb(247, 111, 26)" },
    { "min": 80, "max": 85, "color": "rgb(236, 83, 15)" },
    { "min": 85, "max": 90, "color": "rgb(224, 64, 9)" },
    { "min": 90, "max": 95, "color": "rgb(222, 62, 8)" },
    { "min": 95, "max": 100, "color": "rgb(214, 53, 6)" },
    { "min": 100, "max": 105, "color": "rgb(202, 42, 4)" },
    { "min": 105, "max": 110, "color": "rgb(189, 32, 2)" },
    { "min": 110, "max": 115, "color": "rgb(173, 23, 1)" },
    { "min": 115, "max": 120, "color": "rgb(157, 16, 1)" },
    { "min": 120, "max": 125, "color": "rgb(139, 9, 2)" },
    { "min": 125, "max": float('inf'), "color": "rgb(122, 4, 3)" },
]

def download_all_noise_maps():
    try:
        data = request.get_json()
        received_urls = validate_request_data(data)

        pdf_pages = []
        for index, url in enumerate(received_urls):
            page_pdf = process_single_url(url, index)
            if page_pdf:
                pdf_pages.append(page_pdf)

        if not pdf_pages:
            logger.error("No maps were successfully processed.")
            return jsonify({"error": "No maps were successfully processed."}), 400

        final_pdf = compile_pdf(pdf_pages)
        logger.info("PDF successfully created with all maps.")

        return send_file(
            final_pdf,
            as_attachment=True,
            download_name="ndt-srn-noise-report.pdf",
            mimetype="application/pdf"
        )

    except Exception as e:
        logger.error("Error in /download-all:", str(e))
        return jsonify({"error": str(e)}), 500


def validate_request_data(data):
    received_urls = data.get('received_urls')
    if not received_urls or not isinstance(received_urls, list):
        logger.warning("Invalid or missing 'received_urls'")
        raise ValueError("A list of URLs is required")
    return received_urls

def process_single_url(url, index):
    logger.info(f"Processing URL {index + 1}: {url}")
    try:
        response = requests.get(url)
        if response.status_code != 200:
            logger.warning(f"Failed to fetch {url}, status {response.status_code}")
            return None

        with rasterio.open(BytesIO(response.content)) as src:
            rgb_data, extent, used_ranges = generate_plot_data(src)
            fig = create_plot(rgb_data, extent, used_ranges)
            add_header_and_logo(fig)

            # Save page as PDF
            buffer = BytesIO()
            plt.savefig(buffer, format='pdf', bbox_inches='tight')
            buffer.seek(0)
            plt.close(fig)
            return buffer.getvalue()

    except Exception as e:
        logger.error(f"Error processing {url}: {str(e)}")
        return None

def generate_plot_data(src):
    bounds = src.bounds
    extent = (bounds.left, bounds.right, bounds.bottom, bounds.top)

    data = src.read(1).astype(float)
    nodata_value = src.nodata if src.nodata is not None else np.nan
    data[data == nodata_value] = np.nan

    rgb_data = np.zeros((*data.shape, 4), dtype=np.uint8)
    rgb_data[..., 3] = 0  # transparent

    used_ranges = []
    for entry in color_mapping:
        rgb = tuple(map(int, entry["color"].replace("rgb(", "").replace(")", "").split(", ")))
        min_val, max_val = entry["min"], entry["max"]
        mask = (data >= min_val) & (data < max_val)
        if np.any(mask):
            rgb_data[mask, 0:3] = rgb
            rgb_data[mask, 3] = 255
            used_ranges.append({
                "range": f"{min_val}-{max_val if max_val != float('inf') else '+'}",
                "color": entry["color"]
            })

    return rgb_data, extent, used_ranges

def create_plot(rgb_data, extent, used_ranges):
    fig, ax = plt.subplots(figsize=(14, 10))
    ax.set_facecolor((70/255, 130/255, 180/255, 0.3))
    ax.imshow(rgb_data, origin="upper", extent=extent)

    # Add grid
    xmin, xmax, ymin, ymax = extent
    grid_interval = 0.1
    for lat in np.arange(ymin, ymax, grid_interval):
        ax.axhline(lat, color='black', linewidth=0.5, alpha=0.5)
    for lon in np.arange(xmin, xmax, grid_interval):
        ax.axvline(lon, color='black', linewidth=0.5, alpha=0.5)

    ax.set_xlabel("Longitude")
    ax.set_ylabel("Latitude")

    # Add legend
    patches = []
    for entry in used_ranges:
        rgb_vals = entry["color"].replace("rgb(", "").replace(")", "").split(", ")
        hex_color = "#" + "".join([hex(int(c))[2:].zfill(2) for c in rgb_vals])
        patches.append(mpatches.Patch(color=hex_color, label=entry["range"]))
    ax.legend(handles=patches, loc="lower right", title="Noise in dB re 1µPa", fontsize=8)

    return fig

def add_header_and_logo(fig):
    # Header
    header_height = 0.1
    fig.subplots_adjust(top=1 - header_height)
    header_ax = fig.add_axes([0, 1 - header_height, 1, header_height], frame_on=False)
    header_ax.axis("off")
    header_ax.add_patch(plt.Rectangle((0, 0), 1, 1, color="#e4e9ef", transform=header_ax.transAxes))
    header_ax.text(0.5, 0.5, "Shipping Radiated Noise Mapping", 
                   fontsize=33, color="#0c4692", fontweight='bold',
                   ha='center', va='center', fontfamily="serif")


    # LOGO
    logo_path = os.path.join("src",  "assets", "ndtlogo.png")

    if os.path.exists(logo_path):
        
        logo_img = Image.open(logo_path).convert("RGBA")
        logo_array = np.array(logo_img)

        logo_ax = fig.add_axes([0.01, 1 - header_height + 0.01, 0.15, 0.08], frame_on=False)
        logo_ax.axis("off")
        logo_ax.imshow(logo_array, aspect='auto')
    else:
        print(f"Logo not found at {logo_path}")


def compile_pdf(pdf_pages):
    from PyPDF2 import PdfMerger
    merger = PdfMerger()
    for page in pdf_pages:
        merger.append(BytesIO(page))

    output_buffer = BytesIO()
    merger.write(output_buffer)
    merger.close()
    output_buffer.seek(0)
    return output_buffer
