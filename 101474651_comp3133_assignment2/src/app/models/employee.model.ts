export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  position: string;
  profilePicture?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface AuthUser {
  id: string;
  username: string;
  email: string;
}
