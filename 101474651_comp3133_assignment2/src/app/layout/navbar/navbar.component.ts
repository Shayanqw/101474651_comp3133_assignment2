import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgIf } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { ApiHealthService } from '../../services/api-health.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, NgIf],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
})
export class NavbarComponent implements OnInit, OnDestroy {
  private readonly auth = inject(AuthService);
  private readonly health = inject(ApiHealthService);
  private timer?: ReturnType<typeof setInterval>;

  /** Shown display name from stored user (lifecycle: refresh periodically is optional — we use simple snapshot). */
  displayName: string | null = null;
  /** Axios `/health` probe (optional UX hint). */
  apiReachable: boolean | null = null;

  ngOnInit(): void {
    this.syncUser();
    this.timer = setInterval(() => this.syncUser(), 60_000);
    this.health.ping().subscribe((ok) => (this.apiReachable = ok));
  }

  ngOnDestroy(): void {
    if (this.timer) {
      clearInterval(this.timer);
    }
  }

  logout(): void {
    this.auth.logout();
  }

  get loggedIn(): boolean {
    return this.auth.isLoggedIn();
  }

  private syncUser(): void {
    const u = this.auth.getStoredUser();
    this.displayName = u?.username ?? null;
  }
}
