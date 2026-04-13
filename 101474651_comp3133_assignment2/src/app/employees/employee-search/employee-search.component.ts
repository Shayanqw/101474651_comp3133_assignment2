import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NgFor, NgIf } from '@angular/common';
import { EmployeeGraphqlService } from '../../services/employee-graphql.service';
import type { Employee } from '../../models/employee.model';
import { EmployeeFullNamePipe } from '../../pipes/employee-full-name.pipe';

@Component({
  selector: 'app-employee-search',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, NgFor, NgIf, EmployeeFullNamePipe],
  templateUrl: './employee-search.component.html',
  styleUrl: './employee-search.component.scss',
})
export class EmployeeSearchComponent {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(EmployeeGraphqlService);

  readonly form = this.fb.nonNullable.group({
    department: [''],
    position: [''],
  });

  results: Employee[] = [];
  searched = false;
  loading = false;
  error: string | null = null;

  search(): void {
    this.error = null;
    this.searched = true;
    this.loading = true;
    const { department, position } = this.form.getRawValue();
    if (!department.trim() && !position.trim()) {
      this.error = 'Enter a department and/or position to search.';
      this.results = [];
      this.loading = false;
      return;
    }
    this.api.searchEmployees(department, position).subscribe({
      next: (list) => {
        this.results = list;
        this.loading = false;
      },
      error: (e: Error) => {
        this.error = e.message;
        this.loading = false;
      },
    });
  }

  trackByEmpId(_index: number, e: Employee): string {
    return e.id;
  }

  clear(): void {
    this.form.reset();
    this.results = [];
    this.searched = false;
    this.error = null;
  }
}
