// client.ts (o donde crees el ApolloClient)

import { ApolloClient, InMemoryCache } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import UploadHttpLink from 'apollo-upload-client/UploadHttpLink.mjs';

// const GRAPHQL_ENDPOINT = 'http://127.0.0.1:8000/graphql/';
const GRAPHQL_ENDPOINT = 'https://uno-be-django-jafet.onrender.com/graphql/';

// Link que soporta uploads (multipart/form-data)
const uploadLink = new UploadHttpLink({
  uri: GRAPHQL_ENDPOINT,
  // si necesitas credenciales/cookies:
  // credentials: 'include',
});

// Middleware de auth (igual que ya tenías)
const authLink = setContext((_, { headers }) => {
  const token = localStorage.getItem('authToken');

  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : '',
    },
  };
});

// Cliente Apollo final
export const client = new ApolloClient({
  link: authLink.concat(uploadLink as any),
  cache: new InMemoryCache({
    typePolicies: {
      RankingItemType: {
        keyFields: false,
      },
    },
  }),
});
