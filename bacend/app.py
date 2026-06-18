from flask import Flask, jsonify
from flask_cors import CORS
from graphql_server.flask import GraphQLView
from src.schema import fetchNoiseMapSchema
from src.modules.Report.download import download_all_noise_maps
from dotenv import load_dotenv
import os
load_dotenv()
app = Flask(__name__)

domain_name = os.getenv("DOMAIN_NAME")
CORS(app, resources={r"/api/*": {"origins": domain_name}})

# Add the health check route
@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy"}), 200

# Add the GraphQL endpoint
app.add_url_rule(
    '/api/v0',
    view_func=GraphQLView.as_view(
        'graphql',
        schema=fetchNoiseMapSchema,
        graphiql=True
    )
)


@app.route('/api/v0/download', methods=['POST'])
def download_noise():
    return download_all_noise_maps()

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True, threaded=True)
