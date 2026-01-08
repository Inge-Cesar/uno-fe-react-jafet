import React from 'react';
import { ApolloProvider as Provider } from '@apollo/client/react';
import { client } from '../../config/apollo';

interface ApolloProviderProps {
  children: React.ReactNode;
}

export const ApolloProvider: React.FC<ApolloProviderProps> = ({ children }) => {
  return (
    <Provider client={client}>
      {children}
    </Provider>
  );
};
