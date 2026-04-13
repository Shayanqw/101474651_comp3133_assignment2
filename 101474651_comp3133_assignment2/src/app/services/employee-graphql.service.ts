import { Injectable } from '@angular/core';
import { Apollo } from 'apollo-angular';
import { gql } from 'apollo-angular';
import { Observable, map, catchError, throwError } from 'rxjs';
import type { Employee } from '../models/employee.model';

const EMPLOYEES = gql`
  query Employees($filter: EmployeeFilter) {
    employees(filter: $filter) {
      id
      firstName
      lastName
      email
      department
      position
      profilePicture
    }
  }
`;

const EMPLOYEE = gql`
  query Employee($id: ID!) {
    employee(id: $id) {
      id
      firstName
      lastName
      email
      department
      position
      profilePicture
      createdAt
      updatedAt
    }
  }
`;

const SEARCH = gql`
  query SearchEmployees($department: String, $position: String) {
    searchEmployees(department: $department, position: $position) {
      id
      firstName
      lastName
      email
      department
      position
      profilePicture
    }
  }
`;

const ADD_EMPLOYEE = gql`
  mutation AddEmployee($input: EmployeeInput!) {
    addEmployee(input: $input) {
      id
      firstName
      lastName
      email
      department
      position
      profilePicture
    }
  }
`;

const UPDATE_EMPLOYEE = gql`
  mutation UpdateEmployee($id: ID!, $input: EmployeeInput!) {
    updateEmployee(id: $id, input: $input) {
      id
      firstName
      lastName
      email
      department
      position
      profilePicture
    }
  }
`;

const DELETE_EMPLOYEE = gql`
  mutation DeleteEmployee($id: ID!) {
    deleteEmployee(id: $id)
  }
`;

@Injectable({
  providedIn: 'root',
})
export class EmployeeGraphqlService {
  constructor(private readonly apollo: Apollo) {}

  getEmployees(filter?: { department?: string; position?: string } | null): Observable<Employee[]> {
    return this.apollo
      .query<{ employees: Employee[] }>({
        query: EMPLOYEES,
        variables: { filter: filter || null },
        fetchPolicy: 'network-only',
      })
      .pipe(
        map((r) => r.data?.employees ?? []),
        catchError((e) => this.mapErr(e))
      );
  }

  getEmployee(id: string): Observable<Employee | null> {
    return this.apollo
      .query<{ employee: Employee | null }>({
        query: EMPLOYEE,
        variables: { id },
        fetchPolicy: 'network-only',
      })
      .pipe(
        map((r) => r.data?.employee ?? null),
        catchError((e) => this.mapErr(e))
      );
  }

  searchEmployees(department: string, position: string): Observable<Employee[]> {
    return this.apollo
      .query<{ searchEmployees: Employee[] }>({
        query: SEARCH,
        variables: {
          department: department?.trim() || null,
          position: position?.trim() || null,
        },
        fetchPolicy: 'network-only',
      })
      .pipe(
        map((r) => r.data?.searchEmployees ?? []),
        catchError((e) => this.mapErr(e))
      );
  }

  addEmployee(input: {
    firstName: string;
    lastName: string;
    email: string;
    department: string;
    position: string;
    profilePicture?: string;
  }): Observable<Employee> {
    return this.apollo
      .mutate<{ addEmployee: Employee }>({
        mutation: ADD_EMPLOYEE,
        variables: { input },
      })
      .pipe(
        map((r) => {
          const e = r.data?.addEmployee;
          if (!e) {
            throw new Error('No data returned');
          }
          return e;
        }),
        catchError((e) => this.mapErr(e))
      );
  }

  updateEmployee(
    id: string,
    input: {
      firstName: string;
      lastName: string;
      email: string;
      department: string;
      position: string;
      profilePicture?: string;
    }
  ): Observable<Employee> {
    return this.apollo
      .mutate<{ updateEmployee: Employee }>({
        mutation: UPDATE_EMPLOYEE,
        variables: { id, input },
      })
      .pipe(
        map((r) => {
          const e = r.data?.updateEmployee;
          if (!e) {
            throw new Error('No data returned');
          }
          return e;
        }),
        catchError((e) => this.mapErr(e))
      );
  }

  deleteEmployee(id: string): Observable<boolean> {
    return this.apollo
      .mutate<{ deleteEmployee: boolean }>({
        mutation: DELETE_EMPLOYEE,
        variables: { id },
      })
      .pipe(
        map((r) => !!r.data?.deleteEmployee),
        catchError((e) => this.mapErr(e))
      );
  }

  private mapErr(err: unknown): Observable<never> {
    let message = 'Request failed';
    if (err && typeof err === 'object' && 'graphQLErrors' in err) {
      const g = (err as { graphQLErrors?: { message?: string }[] }).graphQLErrors;
      if (g?.length && g[0].message) {
        message = g[0].message;
      }
    } else if (err instanceof Error) {
      message = err.message;
    }
    return throwError(() => new Error(message));
  }
}
