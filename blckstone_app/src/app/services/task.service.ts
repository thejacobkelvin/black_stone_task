import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, combineLatest } from 'rxjs/operators';
import { Task, TaskStatus, Priority, TaskFilter, WorkBreakup, FollowUp } from '../models/task.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private tasksSubject = new BehaviorSubject<Task[]>([]);
  private filterSubject = new BehaviorSubject<TaskFilter>({});
  
  public tasks$ = this.tasksSubject.asObservable();
  public filter$ = this.filterSubject.asObservable();

  private mockTasks: Task[] = [
    {
      id: 27104,
      subject: "Remove my email id for Dubai Branch from Cheque Request email",
      lastActivity: "12/09/2025 15:43",
      status: "In Progress",
      responsible: "Saravana Kannan S",
      priority: "P2",
      developer: "Jerrin Vimalraj J",
      dueDate: "11/09/2025",
      description: "Need to remove specific email ID from the cheque request workflow for Dubai branch operations.",
      estimatedHours: 4,
      actualHours: 2.5
    },
    {
      id: 26906,
      subject: "NEED TO REMOVE BILLHEADS JOB:2506788,2507809,2507826...",
      lastActivity: "12/09/2025 15:33",
      status: "Not Started",
      responsible: "Sai Vijay",
      priority: "P3",
      developer: "Hariharan M",
      description: "Remove specific billhead jobs from the system as requested.",
      estimatedHours: 3
    },
    {
      id: 27143,
      subject: "CHECK CREDIT SYSTEM AS PER ATTACHED EMAIL",
      lastActivity: "12/09/2025 15:24",
      status: "Not Started",
      responsible: "Rajesh M",
      priority: "P3",
      developer: "Victor P",
      description: "Verify credit system functionality based on attached email requirements.",
      estimatedHours: 6
    },
    {
      id: 27273,
      subject: "NEED TO CHANGE BILLHEADS JOB:2508129,2508131,2508132...",
      lastActivity: "12/09/2025 15:23",
      status: "Not Started",
      responsible: "Hariharan M",
      priority: "P3",
      developer: "Hariharan M",
      description: "Modify specific billhead jobs according to new requirements.",
      estimatedHours: 4
    },
    {
      id: 27246,
      subject: "ETO and ETA not showing in export register",
      lastActivity: "12/09/2025 14:51",
      status: "Not Started",
      responsible: "Saravanan M",
      priority: "P1",
      developer: "Jerrin Vimalraj J",
      description: "Fix display issues with ETO and ETA fields in the export register module.",
      estimatedHours: 8
    },
    {
      id: 27221,
      subject: "INVOICE CHG CHANGE",
      lastActivity: "16/09/2025 14:47",
      status: "Not Started",
      responsible: "Mathumathi",
      priority: "P1",
      developer: "Jerrin Vimalraj J",
      description: "Update invoice change functionality as per new business requirements.",
      estimatedHours: 5
    },
    {
      id: 27219,
      subject: "Invoice Customer Reference Number in OCS",
      lastActivity: "12/09/2025 14:44",
      status: "Open",
      responsible: "Jerrin Vimalraj J",
      priority: "P1",
      developer: "Jerrin Vimalraj J",
      description: "Implement customer reference number field in OCS invoice system.",
      estimatedHours: 6,
      actualHours: 1.5
    },
    {
      id: 27207,
      subject: "BLISS Access Change - Dominic Savio(22080101)",
      lastActivity: "12/09/2025 13:34",
      status: "In Progress",
      responsible: "Maria George Jep...",
      priority: "P1",
      developer: "Jerrin Vimalraj J",
      description: "Update BLISS system access permissions for user Dominic Savio.",
      estimatedHours: 2,
      actualHours: 1
    },
    {
      id: 27072,
      subject: "Invoice Request Received for Unapproved Customer",
      lastActivity: "16/09/2025 13:00",
      status: "In Progress",
      responsible: "Jerrin Vimalraj J",
      priority: "P1",
      developer: "Jerrin Vimalraj J",
      description: "Handle invoice requests for customers that haven't been approved yet.",
      estimatedHours: 4,
      actualHours: 2
    }
  ];

  constructor(private authService: AuthService) {
    this.loadTasks();
  }

  private loadTasks(): void {
    // Initialize with overdue status for tasks past due date
    const tasksWithStatus = this.mockTasks.map(task => {
      if (task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'Completed') {
        return { ...task, status: 'Overdue' as TaskStatus };
      }
      return task;
    });
    this.tasksSubject.next(tasksWithStatus);
  }

  getTasks(): Observable<Task[]> {
    return of(this.mockTasks);
    // return combineLatest([this.tasks$, this.filter$, this.authService.currentUser$]).pipe(
    //   map(([tasks, filter, user]) => {
    //     let filteredTasks = [...tasks];

    //     // Apply role-based filtering
    //     if (user) {
    //       if (user.role === 'developer') {
    //         filteredTasks = filteredTasks.filter(task => 
    //           task.developer === user.name || task.responsible === user.name
    //         );
    //       } else if (user.role === 'user') {
    //         filteredTasks = filteredTasks.filter(task => task.responsible === user.name);
    //       }
    //       // Managers see all tasks
    //     }

    //     // Apply filters
    //     if (filter.status && filter.status.length > 0) {
    //       filteredTasks = filteredTasks.filter(task => filter.status!.includes(task.status));
    //     }

    //     if (filter.priority && filter.priority.length > 0) {
    //       filteredTasks = filteredTasks.filter(task => filter.priority!.includes(task.priority));
    //     }

    //     if (filter.developer) {
    //       filteredTasks = filteredTasks.filter(task => 
    //         task.developer.toLowerCase().includes(filter.developer!.toLowerCase())
    //       );
    //     }

    //     if (filter.responsible) {
    //       filteredTasks = filteredTasks.filter(task => 
    //         task.responsible.toLowerCase().includes(filter.responsible!.toLowerCase())
    //       );
    //     }

    //     if (filter.search) {
    //       const searchTerm = filter.search.toLowerCase();
    //       filteredTasks = filteredTasks.filter(task => 
    //         task.subject.toLowerCase().includes(searchTerm) ||
    //         task.id.toString().includes(searchTerm) ||
    //         task.responsible.toLowerCase().includes(searchTerm) ||
    //         task.developer.toLowerCase().includes(searchTerm)
    //       );
    //     }

    //     return filteredTasks;
    //   })
    // );
  }

  getTaskById(id: number): Observable<Task | undefined> {
    return this.tasks$.pipe(
      map(tasks => tasks.find(task => task.id === id))
    );
  }

  updateTask(updatedTask: Task): Observable<Task> {
    const currentTasks = this.tasksSubject.value;
    const taskIndex = currentTasks.findIndex(task => task.id === updatedTask.id);
    
    if (taskIndex !== -1) {
      currentTasks[taskIndex] = { ...updatedTask, lastActivity: new Date().toLocaleString() };
      this.tasksSubject.next([...currentTasks]);
    }
    
    return of(updatedTask);
  }

  updateFilter(filter: TaskFilter): void {
    this.filterSubject.next(filter);
  }

  clearFilter(): void {
    this.filterSubject.next({});
  }

  getTaskCounts(): Observable<{[key: string]: number}> {
    return this.tasks$.pipe(
      map(tasks => {
        const counts = {
          'In Progress': 0,
          'Completed': 0,
          'Confirmed': 0,
          'Overdue': 0,
          'Not Started': 0,
          'Open': 0,
          'On Hold': 0
        };
        
        tasks.forEach(task => {
          counts[task.status] = (counts[task.status] || 0) + 1;
        });
        
        return counts;
      })
    );
  }

  addWorkBreakup(taskId: number, workBreakup: Omit<WorkBreakup, 'id'>): Observable<Task | undefined> {
    const currentTasks = this.tasksSubject.value;
    const taskIndex = currentTasks.findIndex(task => task.id === taskId);
    
    if (taskIndex !== -1) {
      const task = currentTasks[taskIndex];
      if (!task.workBreakups) task.workBreakups = [];
      
      const newWorkBreakup: WorkBreakup = {
        ...workBreakup,
        id: Date.now()
      };
      
      task.workBreakups.push(newWorkBreakup);
      task.actualHours = (task.actualHours || 0) + workBreakup.hours;
      task.lastActivity = new Date().toLocaleString();
      
      this.tasksSubject.next([...currentTasks]);
      return of(task);
    }
    
    return of(undefined);
  }

  addFollowUp(taskId: number, followUp: Omit<FollowUp, 'id'>): Observable<Task | undefined> {
    const currentTasks = this.tasksSubject.value;
    const taskIndex = currentTasks.findIndex(task => task.id === taskId);
    
    if (taskIndex !== -1) {
      const task = currentTasks[taskIndex];
      if (!task.followUps) task.followUps = [];
      
      const newFollowUp: FollowUp = {
        ...followUp,
        id: Date.now()
      };
      
      task.followUps.push(newFollowUp);
      task.lastActivity = new Date().toLocaleString();
      
      this.tasksSubject.next([...currentTasks]);
      return of(task);
    }
    
    return of(undefined);
  }
}
