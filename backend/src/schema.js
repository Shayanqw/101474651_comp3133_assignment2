const gql = require('graphql-tag');

const typeDefs = gql`
  type User {
    id: ID!
    username: String!
    email: String!
  }

  type Employee {
    id: ID!
    firstName: String!
    lastName: String!
    email: String!
    department: String!
    position: String!
    profilePicture: String
    createdAt: String
    updatedAt: String
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  input EmployeeFilter {
    department: String
    position: String
  }

  input EmployeeInput {
    firstName: String!
    lastName: String!
    email: String!
    department: String!
    position: String!
    profilePicture: String
  }

  type Query {
    me: User
    employees(filter: EmployeeFilter): [Employee!]!
    employee(id: ID!): Employee
    searchEmployees(department: String, position: String): [Employee!]!
  }

  type Mutation {
    signup(username: String!, email: String!, password: String!): AuthPayload!
    login(username: String!, password: String!): AuthPayload!
    addEmployee(input: EmployeeInput!): Employee!
    updateEmployee(id: ID!, input: EmployeeInput!): Employee!
    deleteEmployee(id: ID!): Boolean!
  }
`;

module.exports = { typeDefs };
