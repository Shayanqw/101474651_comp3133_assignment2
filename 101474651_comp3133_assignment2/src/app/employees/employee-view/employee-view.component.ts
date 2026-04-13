import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { NgIf } from '@angular/common';
import { EmployeeGraphqlService } from '../../services/employee-graphql.service';
import type { Employee } from '../../models/employee.model';
import { EmployeeFullNamePipe } from '../../pipes/employee-full-name.pipe';

@Component({
  selector: 'app-employee-view',
  standalone: true,
  imports: [RouterLink, NgIf, EmployeeFullNamePipe],
  templateUrl: './employee-view.component.html',
  styleUrl: './employee-view.component.scss',
})
export class EmployeeViewComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(EmployeeGraphqlService);

  employee: Employee | null = null;
  loading = true;
  error: string | null = null;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.error = 'Missing id';
      this.loading = false;
      return;
    }
    this.api.getEmployee(id).subscribe({
      next: (e) => {
        this.employee = e;
        this.loading = false;
        if (!e) {
          this.error = 'Employee not found.';
        }
      },
      error: (err: Error) => {
        this.error = err.message;
        this.loading = false;
      },
    });
  }
}
