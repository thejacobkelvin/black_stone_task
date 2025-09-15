export interface Task {
    id: number;
    subject: string;
    lastActivity: string;
    status: TaskStatus;
    responsible: string;
    priority: Priority;
    developer: string;
    dueDate?: string;
    description?: string;
    workBreakups?: WorkBreakup[];
    followUps?: FollowUp[];
    estimatedHours?: number;
    actualHours?: number;
  }
  
  export type TaskStatus = 'Not Started' | 'Open' | 'In Progress' | 'On Hold' | 'Completed' | 'Confirmed' | 'Overdue';
  export type Priority = 'P1' | 'P2' | 'P3';
  export type UserRole = 'manager' | 'developer' | 'user';
  
  export interface WorkBreakup {
    id: number;
    date: string;
    hours: number;
    description: string;
    developer: string;
  }
  
  export interface FollowUp {
    id: number;
    date: string;
    comment: string;
    author: string;
    attachments?: string[];
  }
  
  export interface User {
    id: number;
    name: string;
    role: UserRole;
    email: string;
  }
  
  export interface TaskFilter {
    status?: TaskStatus[];
    priority?: Priority[];
    developer?: string;
    responsible?: string;
    search?: string;
  }