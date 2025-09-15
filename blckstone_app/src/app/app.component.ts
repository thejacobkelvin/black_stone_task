import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, NavigationEnd, Event as RouterEvent } from '@angular/router';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  
})
export class AppComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  title = 'Task Management System';
  currentRoute = '';
  isAuthenticated$ = this.authService.currentUser$;

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    // Track route changes for conditional styling/behavior
    this.router.events
      .pipe(
        filter((event: RouterEvent): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntil(this.destroy$)
      )
      .subscribe((event: NavigationEnd) => {
        this.currentRoute = event.url;
      });

    // Check authentication status and redirect if needed
    this.checkAuthenticationStatus();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private checkAuthenticationStatus(): void {
    // If user is not authenticated and trying to access protected routes
    if (!this.authService.isAuthenticated() && 
        this.currentRoute !== '/login' && 
        this.currentRoute !== '') {
      this.router.navigate(['/login']);
    }
  }

  get isLoginPage(): boolean {
    return this.currentRoute === '/login' || this.currentRoute === '';
  }

  get isDashboardPage(): boolean {
    return this.currentRoute.includes('/dashboard');
  }
}