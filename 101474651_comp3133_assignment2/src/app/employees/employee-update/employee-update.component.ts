import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgIf } from '@angular/common';
import { EmployeeGraphqlService } from '../../services/employee-graphql.service';
import { MarkInvalidDirective } from '../../directives/mark-invalid.directive';

const MAX_FILE_BYTES = 750_000;
const ALLOWED = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

@Component({
  selector: 'app-employee-update',
  standalone: true,
  imports: [ReactiveFormsModule, NgIf, MarkInvalidDirective],
  templateUrl: './employee-update.component.html',
  styleUrl: './employee-update.component.scss',
})
export class EmployeeUpdateComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(EmployeeGraphqlService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  employeeId: string | null = null;

  readonly form = this.fb.nonNullable.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    department: ['', [Validators.required, Validators.minLength(2)]],
    position: ['', [Validators.required, Validators.minLength(2)]],
  });

  existingPicture: string | null = null;
  pictureDataUrl: string | null = null;
  previewUrl: string | null = null;
  fileError: string | null = null;
  submitError: string | null = null;
  loadError: string | null = null;
  loading = false;
  pageLoading = true;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.loadError = 'Missing id';
      this.pageLoading = false;
      return;
    }
    this.employeeId = id;
    this.api.getEmployee(id).subscribe({
      next: (e) => {
        this.pageLoading = false;
        if (!e) {
          this.loadError = 'Employee not found.';
          return;
        }
        this.form.patchValue({
          firstName: e.firstName,
          lastName: e.lastName,
          email: e.email,
          department: e.department,
          position: e.position,
        });
        this.existingPicture = e.profilePicture ?? null;
        this.previewUrl = this.existingPicture;
      },
      error: (err: Error) => {
        this.pageLoading = false;
        this.loadError = err.message;
      },
    });
  }

  onFile(ev: Event): void {
    this.fileError = null;
    this.pictureDataUrl = null;
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      this.previewUrl = this.existingPicture;
      return;
    }
    if (!ALLOWED.includes(file.type)) {
      this.fileError = 'Use JPEG, PNG, GIF, or WebP.';
      input.value = '';
      this.previewUrl = this.existingPicture;
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      this.fileError = 'Image must be under 750 KB.';
      input.value = '';
      this.previewUrl = this.existingPicture;
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result === 'string') {
        this.pictureDataUrl = result;
        this.previewUrl = result;
      }
    };
    reader.readAsDataURL(file);
  }

  cancel(): void {
    void this.router.navigate(['/employees']);
  }

  save(): void {
    this.submitError = null;
    if (!this.employeeId) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;
    const v = this.form.getRawValue();
    const input: Parameters<EmployeeGraphqlService['updateEmployee']>[1] = { ...v };
    if (this.pictureDataUrl) {
      input.profilePicture = this.pictureDataUrl;
    } else if (this.existingPicture) {
      input.profilePicture = this.existingPicture;
    } else {
      input.profilePicture = '';
    }
    this.api.updateEmployee(this.employeeId, input).subscribe({
      next: () => {
        this.loading = false;
        void this.router.navigate(['/employees']);
      },
      error: (e: Error) => {
        this.loading = false;
        this.submitError = e.message;
      },
    });
  }
}
