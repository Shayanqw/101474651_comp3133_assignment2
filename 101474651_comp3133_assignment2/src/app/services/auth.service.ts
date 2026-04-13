import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Apollo, gql } from 'apollo-angular';
import { Observable, map, tap, catchError, throwError } from 'rxjs';
import type { AuthUser } from '../models/employee.model';

const LOGIN = gql`
  mutation Login($username: String!, $password: String!) {
    login(username: $username, password: $password) {
      token
      user {
        id
        username
        email
      }
    }
  }
`;

const SIGNUP = gql`
  mutation Signup($username: String!, $email: String!, $password: String!) {
    signup(username: $username, email: $email, password: $password) {
      token
      user {
        id
        username
        email
      }
    }
  }
`;

const ME = gql`
  query Me {
    me {
      id
      username
      email
    }
  }
`;

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly tokenKey = 'auth_token';
  private readonly userKey = 'auth_user';

  constructor(
    private readonly apollo: Apollo,
    private readonly router: Router
  ) {}

  get token(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  isLoggedIn(): boolean {
    return !!this.token;
  }

  getStoredUser(): AuthUser | null {
    const raw = localStorage.getItem(this.userKey);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  }

  login(username: string, password: string): Observable<AuthUser> {
    return this.apollo
      .mutate<{ login: { token: string; user: AuthUser } }>({
        mutation: LOGIN,
        variables: { username, password },
      })
      .pipe(
        map((res) => {
          const data = res.data?.login;
          if (!data) {
            throw new Error('No data returned');
          }
          return data;
        }),
        tap((data) => this.persistSession(data.token, data.user)),
        map((data) => data.user),
        catchError((err) => this.mapGraphqlError(err))
      );
  }

  signup(username: string, email: string, password: string): Observable<AuthUser> {
    return this.apollo
      .mutate<{ signup: { token: string; user: AuthUser } }>({
        mutation: SIGNUP,
        variables: { username, email, password },
      })
      .pipe(
        map((res) => {
          const data = res.data?.signup;
          if (!data) {
            throw new Error('No data returned');
          }
          return data;
        }),
        tap((data) => this.persistSession(data.token, data.user)),
        map((data) => data.user),
        catchError((err) => this.mapGraphqlError(err))
      );
  }

  refreshMe(): Observable<AuthUser | null> {
    if (!this.token) {
      return new Observable((sub) => {
        sub.next(null);
        sub.complete();
      });
    }
    return this.apollo
      .query<{ me: AuthUser | null }>({
        query: ME,
        fetchPolicy: 'network-only',
      })
      .pipe(
        map((res) => res.data?.me ?? null),
        tap((user) => {
          if (user) {
            localStorage.setItem(this.userKey, JSON.stringify(user));
          }
        }),
        catchError(() => {
          this.clearSession();
          return throwError(() => new Error('Session expired'));
        })
      );
  }

  logout(): void {
    this.clearSession();
    void this.router.navigate(['/login']);
  }

  private persistSession(token: string, user: AuthUser): void {
    localStorage.setItem(this.tokenKey, token);
    localStorage.setItem(this.userKey, JSON.stringify(user));
  }

  private clearSession(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
  }

  private mapGraphqlError(err: unknown): Observable<never> {
    const message = this.extractMessage(err);
    return throwError(() => new Error(message));
  }

  private extractMessage(err: unknown): string {
    if (err && typeof err === 'object' && 'graphQLErrors' in err) {
      const g = (err as { graphQLErrors?: { message?: string }[] }).graphQLErrors;
      if (g?.length && g[0].message) {
        return g[0].message;
      }
    }
    if (err instanceof Error) {
      return err.message;
    }
    return 'Request failed';
  }
}
