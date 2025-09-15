import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { User, UserRole } from '../models/task.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  private mockUsers: User[] = [
    { id: 1, name: 'Manager Admin', role: 'manager', email: 'manager@company.com' },
    { id: 2, name: 'Jerrin Vimalraj J', role: 'developer', email: 'jerrin@company.com' },
    { id: 3, name: 'Hariharan M', role: 'developer', email: 'hariharan@company.com' },
    { id: 4, name: 'Victor P', role: 'developer', email: 'victor@company.com' },
    { id: 5, name: 'End User', role: 'user', email: 'user@company.com' }
  ];

  constructor() {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      this.currentUserSubject.next(JSON.parse(storedUser));
    }
  }

  login(email: string, role: UserRole): Observable<User | null> {
    const user = this.mockUsers.find(u => u.role === role) || this.mockUsers[0];
    localStorage.setItem('currentUser', JSON.stringify(user));
    this.currentUserSubject.next(user);
    return this.currentUser$;
  }

  logout(): void {
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
  }

  isAuthenticated(): boolean {
    return this.currentUserSubject.value !== null;
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  hasRole(role: UserRole): boolean {
    const user = this.getCurrentUser();
    return user ? user.role === role : false;
  }
}