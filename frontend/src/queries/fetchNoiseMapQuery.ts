import { gql } from "@apollo/client";

export const QUERY_FETCH_NOISE_MAP = gql`
  query fetchNoiseMap(
    $neCoordinates: CoordinatesInput!
    $swCoordinates: CoordinatesInput!
    $h3CellIds: [String!]!
    $frequency: Int!
    $depth: Int!
  ) {
    noiseMap(
      neCoordinates: $neCoordinates
      swCoordinates: $swCoordinates
      h3CellIds: $h3CellIds
      frequency: $frequency
      depth: $depth
    ) {
      data
      error
    }
  }
`;
