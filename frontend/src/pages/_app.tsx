import React from "react";
import { ApolloProvider } from "@apollo/client";
import { AppProps } from "next/app";
import client from "utils/apolloClient";
import "../styles/global.css";
import { Amplify } from "aws-amplify";
import { Authenticator } from "@aws-amplify/ui-react";
import "@aws-amplify/ui-react/styles.css";
import "../styles/amplify-custom.css";
import useTouchClass from "hooks/useTouchClass";

const awsconfig = {
  aws_project_region: process.env.NEXT_PUBLIC_AWS_PROJECT_REGION,
  aws_cognito_region: process.env.NEXT_PUBLIC_AWS_COGNITO_REGION,
  aws_user_pools_id: process.env.NEXT_PUBLIC_AWS_USER_POOLS_ID,
  aws_user_pools_web_client_id: process.env.NEXT_PUBLIC_AWS_USER_POOLS_WEB_CLIENT_ID,
};

Amplify.configure(awsconfig);


/**
 * This is the main wrapper component for the Next.js application.
 * This component is used to initialize the app with global styles and common layout structure.
 *
 * @param {AppProps}AppProps - Contains the component and pageProps
 * @returns  - The rendered component
 */
const MyApp = ({ Component, pageProps }: AppProps) => {
  useTouchClass();
  return (
    <ApolloProvider client={client}>
      <Authenticator>
        <Component {...pageProps} />
      </Authenticator>
    </ApolloProvider>
  );
};

export default MyApp;
