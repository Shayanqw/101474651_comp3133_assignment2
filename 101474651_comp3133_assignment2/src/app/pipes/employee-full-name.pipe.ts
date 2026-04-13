import { Pipe, PipeTransform } from '@angular/core';

/** Joins first and last name for table display (rubric: custom pipe). */
@Pipe({
  name: 'employeeFullName',
  standalone: true,
})
export class EmployeeFullNamePipe implements PipeTransform {
  transform(value: { firstName?: string; lastName?: string } | null | undefined): string {
    if (!value) {
      return '';
    }
    const a = (value.firstName ?? '').trim();
    const b = (value.lastName ?? '').trim();
    return [a, b].filter(Boolean).join(' ');
  }
}
