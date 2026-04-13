import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './guards/auth.guard';
import { LoginComponent } from './auth/login/login.component';
import { SignupComponent } from './auth/signup/signup.component';
import { EmployeeListComponent } from './employees/employee-list/employee-list.component';
import { EmployeeAddComponent } from './employees/employee-add/employee-add.component';
import { EmployeeViewComponent } from './employees/employee-view/employee-view.component';
import { EmployeeUpdateComponent } from './employees/employee-update/employee-update.component';
import { EmployeeSearchComponent } from './employees/employee-search/employee-search.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'employees' },
  { path: 'login', component: LoginComponent, canActivate: [guestGuard] },
  { path: 'signup', component: SignupComponent, canActivate: [guestGuard] },
  { path: 'employees', component: EmployeeListComponent, canActivate: [authGuard] },
  { path: 'add-employee/_add', component: EmployeeAddComponent, canActivate: [authGuard] },
  { path: 'view-employee/:id', component: EmployeeViewComponent, canActivate: [authGuard] },
  { path: 'update-employee/:id', component: EmployeeUpdateComponent, canActivate: [authGuard] },
  { path: 'search', component: EmployeeSearchComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: 'employees' },
];
