import { ApplicationConfig, inject, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { HttpHeaders, provideHttpClient } from '@angular/common/http';
import { ApolloLink, InMemoryCache } from '@apollo/client/core';
import { setContext } from '@apollo/client/link/context';
import { provideApollo } from 'apollo-angular';
import { HttpLink } from 'apollo-angular/http';

import { routes } from './app.routes';
import { environment } from '../environments/environment';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideHttpClient(),
    provideApollo(() => {
      const httpLink = inject(HttpLink);
      const authLink = setContext(() => {
        const token = localStorage.getItem('auth_token');
        if (!token) {
          return {};
        }
        return {
          headers: new HttpHeaders().set('Authorization', `Bearer ${token}`),
        };
      });
      return {
        link: ApolloLink.from([
          authLink,
          httpLink.create({
            uri: environment.graphqlUri,
          }),
        ]),
        cache: new InMemoryCache(),
      };
    }),
    provideRouter(routes),
  ],
};
