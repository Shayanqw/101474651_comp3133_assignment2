import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgFor, NgIf } from '@angular/common';
import { EmployeeGraphqlService } from '../../services/employee-graphql.service';
import type { Employee } from '../../models/employee.model';
import { EmployeeFullNamePipe } from '../../pipes/employee-full-name.pipe';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [RouterLink, NgFor, NgIf, EmployeeFullNamePipe],
  templateUrl: './employee-list.component.html',
  styleUrl: './employee-list.component.scss',
})
export class EmployeeListComponent implements OnInit {
  private readonly api = inject(EmployeeGraphqlService);

  employees: Employee[] = [];
  loading = true;
  error: string | null = null;

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = null;
    this.api.getEmployees(null).subscribe({
      next: (list) => {
        this.employees = list;
        this.loading = false;
      },
      error: (e: Error) => {
        this.error = e.message;
        this.loading = false;
      },
    });
  }

  displayName(e: Employee): string {
    const a = e.firstName?.trim() ?? '';
    const b = e.lastName?.trim() ?? '';
    const full = [a, b].filter(Boolean).join(' ');
    return full || e.email;
  }

  trackByEmpId(_index: number, e: Employee): string {
    return e.id;
  }

  deleteEmp(id: string, name: string): void {
    if (!confirm(`Delete employee ${name}?`)) {
      return;
    }
    this.api.deleteEmployee(id).subscribe({
      next: (ok) => {
        if (ok) {
          this.employees = this.employees.filter((e) => e.id !== id);
        }
      },
      error: (e: Error) => alert(e.message),
    });
  }
}
