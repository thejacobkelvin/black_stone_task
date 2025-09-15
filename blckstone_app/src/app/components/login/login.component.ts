import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';
import { AuthService } from '../../services/auth.service';
import { UserRole } from '../../models/task.model';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  loginForm: FormGroup;
  isLoading = false;
  loginError = '';
  returnUrl = '/dashboard';
  showDemoInfo = true;

  // Demo user accounts for easy testing
  demoUsers = [
    {
      email: 'manager@company.com',
      role: 'manager' as UserRole,
      name: 'Manager Admin',
      description: 'Full access to all tasks and team management'
    },
    {
      email: 'jerrin@company.com',
      role: 'developer' as UserRole,
      name: 'Jerrin Vimalraj J',
      description: 'Can view and work on assigned development tasks'
    },
    {
      email: 'hariharan@company.com',
      role: 'developer' as UserRole,
      name: 'Hariharan M',
      description: 'Can view and work on assigned development tasks'
    },
    {
      email: 'victor@company.com',
      role: 'developer' as UserRole,
      name: 'Victor P',
      description: 'Can view and work on assigned development tasks'
    },
    {
      email: 'user@company.com',
      role: 'user' as UserRole,
      name: 'End User',
      description: 'Can view tasks they created or are responsible for'
    }
  ];

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      role: ['', Validators.required],
      rememberMe: [false]
    });
  }

  ngOnInit(): void {
    // Get return URL from route parameters or default to dashboard
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/dashboard';

    // Redirect if already logged in
    if (this.authService.isAuthenticated()) {
      this.router.navigate([this.returnUrl]);
      return;
    }

    // Set up form validation messages
    this.setupFormValidation();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setupFormValidation(): void {
    // Clear login error when form values change
    this.loginForm.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.loginError = '';
      });
  }

  onLogin(): void {
    if (this.loginForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.isLoading = true;
    this.loginError = '';

    const { email, role, rememberMe } = this.loginForm.value;

    this.authService.login(email, role as UserRole)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => this.isLoading = false)
      )
      .subscribe({
        next: (user) => {
          if (user) {
            // Handle remember me functionality
            if (rememberMe) {
              localStorage.setItem('rememberLogin', 'true');
            }
            
            // Navigate to return URL or dashboard
            this.router.navigate([this.returnUrl]);
          } else {
            this.loginError = 'Invalid credentials. Please try again.';
          }
        },
        error: (error) => {
          console.error('Login error:', error);
          this.loginError = 'Login failed. Please check your credentials and try again.';
        }
      });
  }

  private markFormGroupTouched(): void {
    Object.keys(this.loginForm.controls).forEach(key => {
      this.loginForm.get(key)?.markAsTouched();
    });
  }

  // Quick login with demo accounts
  quickLogin(demoUser: any): void {
    this.loginForm.patchValue({
      email: demoUser.email,
      role: demoUser.role
    });
    this.onLogin();
  }

  // Toggle demo info visibility
  toggleDemoInfo(): void {
    this.showDemoInfo = !this.showDemoInfo;
  }

  // Form field error checking
  hasError(fieldName: string, errorType: string): boolean {
    const field = this.loginForm.get(fieldName);
    return !!(field?.hasError(errorType) && (field?.dirty || field?.touched));
  }

  getErrorMessage(fieldName: string): string {
    const field = this.loginForm.get(fieldName);
    
    if (field?.hasError('required')) {
      return `${this.getFieldDisplayName(fieldName)} is required`;
    }
    
    if (field?.hasError('email')) {
      return 'Please enter a valid email address';
    }
    
    return '';
  }

  private getFieldDisplayName(fieldName: string): string {
    switch (fieldName) {
      case 'email': return 'Email';
      case 'role': return 'Role';
      default: return fieldName;
    }
  }

  // Role selection helper
  onRoleChange(): void {
    const selectedRole = this.loginForm.get('role')?.value;
    const matchingUser = this.demoUsers.find(user => user.role === selectedRole);
    
    if (matchingUser) {
      this.loginForm.patchValue({ email: matchingUser.email });
    }
  }
}