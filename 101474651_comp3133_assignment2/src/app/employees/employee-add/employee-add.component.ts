import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgIf } from '@angular/common';
import { EmployeeGraphqlService } from '../../services/employee-graphql.service';
import { MarkInvalidDirective } from '../../directives/mark-invalid.directive';

const MAX_FILE_BYTES = 750_000;
const ALLOWED = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

@Component({
  selector: 'app-employee-add',
  standalone: true,
  imports: [ReactiveFormsModule, NgIf, MarkInvalidDirective],
  templateUrl: './employee-add.component.html',
  styleUrl: './employee-add.component.scss',
})
export class EmployeeAddComponent {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(EmployeeGraphqlService);
  private readonly router = inject(Router);

  readonly form = this.fb.nonNullable.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    department: ['', [Validators.required, Validators.minLength(2)]],
    position: ['', [Validators.required, Validators.minLength(2)]],
  });

  previewUrl: string | null = null;
  pictureDataUrl: string | null = null;
  fileError: string | null = null;
  submitError: string | null = null;
  loading = false;

  onFile(ev: Event): void {
    this.fileError = null;
    this.previewUrl = null;
    this.pictureDataUrl = null;
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }
    if (!ALLOWED.includes(file.type)) {
      this.fileError = 'Use JPEG, PNG, GIF, or WebP.';
      input.value = '';
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      this.fileError = 'Image must be under 750 KB.';
      input.value = '';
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
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (!this.pictureDataUrl) {
      this.fileError = 'Profile picture is required.';
      return;
    }
    this.loading = true;
    const v = this.form.getRawValue();
    this.api
      .addEmployee({
        ...v,
        profilePicture: this.pictureDataUrl,
      })
      .subscribe({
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
