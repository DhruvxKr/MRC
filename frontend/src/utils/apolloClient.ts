import { ApolloClient, InMemoryCache } from "@apollo/client";

const client = new ApolloClient({
  // TODO: this needs to be set and read from an environment variable
  // Create a .env file and .env.overrides file with BACKEND_ENDPOINT 
  // locally, .env.overrides will override the .env file of production
  uri: "https://backend-srn.uda.solutions/api/v0",
  cache: new InMemoryCache(), // Enabling caching, this can be overriden for specific queries wherever we are calling
  headers: {
    "Content-Type": "application/json",
    // TODO: Need to add authorisation, create a ticket and leave this commented
    // Authorization: `Bearer ${token}`,
  },
});

export default client;
