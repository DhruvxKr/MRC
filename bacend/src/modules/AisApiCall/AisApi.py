import requests
import pandas as pd
import json

# ---------------------------Get data from direct query to endpoint url--------------------------------------
def AisApiCall():
  # Define the endpoint URL
  url = 'https://api.spire.com/graphql'
  
  # Define your query
  query = """
  query { 
    vessels (first:1000) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        id
        updateTimestamp
        staticData {
          aisClass
          flag
          name
          callsign
          timestamp
          updateTimestamp
          shipType
          shipSubType
          mmsi
          imo
          callsign
          dimensions {
            a
            b
            c
            d
            width
            length
          }
        }
        lastPositionUpdate {
          accuracy
          collectionType
          course
          heading
          latitude
          longitude
          maneuver
          navigationalStatus
          rot
          speed
          timestamp
          updateTimestamp
        }
        currentVoyage {
          destination
          draught
          eta
          timestamp
          updateTimestamp
          matchedPort{
            matchScore
            port{
              name
              unlocode
              centerPoint{
                latitude
                longitude
              }
            }
          }
        }
      }
    }
  }
  
  """
  
  # Define the headers, including your token
  headers = {
      'Authorization': 'Bearer YexMr72rYpcAYsspxSYJEto9A2gaqXND',
      'Content-Type': 'application/json'
  }
  
  # Define the payload
  payload = {
      'query': query
  }
  
  # Send the request
  response = requests.post(url, json=payload, headers=headers)
  
  # Use pd.json_normalize to convert the JSON to a DataFrame
  data = response.json()
  df = pd.json_normalize(data['data']['vessels']['nodes'])

  df.rename(columns={'staticData.name':'Name','staticData.mmsi':'MMSI',
                     'lastPositionUpdate.updateTimestamp':'Timestamp','staticData.shipType':'ShipType',
                     'staticData.dimensions.width':'Width','staticData.dimensions.length':'Length',
                     'lastPositionUpdate.latitude':'Latitude','lastPositionUpdate.longitude':'Longitude',
                     'lastPositionUpdate.speed':'Speed','lastPositionUpdate.navigationalStatus':'NavigationalStatus','currentVoyage.draught':'Draught'},inplace=True)
  sub_df = df[["Name","MMSI","Timestamp","ShipType","Width","Length","Latitude","Longitude","Speed","NavigationalStatus","Draught"]]
  
  # Check the response
  if response.status_code == 200:
      print(df.info())   
  else:
      # Print the error
      print(f"Query failed to run by returning code of {response.status_code}. {response.text}")

  return sub_df      

# ---------------------------Data formatting for JSON file--------------------------------------      

def json_data_formatting(file):
  data = json.load(file)
  df = pd.json_normalize(data['data']['vessels']['nodes'])
  df.rename(columns={'staticData.name':'Name','staticData.mmsi':'MMSI',
                     'lastPositionUpdate.updateTimestamp':'Timestamp','staticData.shipType':'ShipType',
                     'staticData.dimensions.width':'Width','staticData.dimensions.length':'Length',
                     'lastPositionUpdate.latitude':'Latitude','lastPositionUpdate.longitude':'Longitude',
                     'lastPositionUpdate.speed':'Speed','lastPositionUpdate.navigationalStatus':'NavigationalStatus','currentVoyage.draught':'Draught'},inplace=True)
  sub_df = df[["Name","MMSI","Timestamp","ShipType","Width","Length","Latitude","Longitude","Speed","NavigationalStatus","Draught"]]
  
  return sub_df

# ---------------------------Data formatting for CSV file--------------------------------------

def csv_data_formatting(df):
  df.rename(columns={'staticData.name':'Name','staticData.mmsi':'MMSI',
                     'lastPositionUpdate.updateTimestamp':'Timestamp','staticData.shipType':'ShipType',
                     'staticData.dimensions.width':'Width','staticData.dimensions.length':'Length',
                     'lastPositionUpdate.latitude':'Latitude','lastPositionUpdate.longitude':'Longitude',
                     'lastPositionUpdate.speed':'Speed','lastPositionUpdate.navigationalStatus':'NavigationalStatus','currentVoyage.draught':'Draught'},inplace=True)
  sub_df = df[["Name","MMSI","Timestamp","ShipType","Width","Length","Latitude","Longitude","Speed","NavigationalStatus","Draught"]]
  
  return sub_df