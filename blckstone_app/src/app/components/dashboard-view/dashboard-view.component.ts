import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { trigger, transition, style, animate } from '@angular/animations';
import { Observable, Subject, combineLatest } from 'rxjs';
import { takeUntil, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { TaskService } from '../../services/task.service';
import { AuthService } from '../../services/auth.service';
import { Task, TaskFilter, User, TaskStatus, Priority } from '../../models/task.model';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';

@Component({
  selector: 'app-dashboard-view',
  templateUrl: './dashboard-view.component.html',
  styleUrls: ['./dashboard-view.component.scss'],
  animations: [
    trigger('slideInOut', [
      transition(':enter', [
        style({ height: 0, opacity: 0 }),
        animate('200ms ease-out', style({ height: '*', opacity: 1 }))
      ]),
      transition(':leave', [
        style({ height: '*', opacity: 1 }),
        animate('200ms ease-in', style({ height: 0, opacity: 0 }))
      ])
    ])
  ]
})
export class DashboardViewComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  @ViewChild('searchInput') searchInput!: ElementRef<HTMLInputElement>;

  // Observables
  currentUser$ = this.authService.currentUser$;
  taskCounts$ = this.taskService.getTaskCounts();
  tasks$ = this.taskService.getTasks();
  
  // Component State
  statusCards: StatusCard[] = [];
  searchTerm = '';
  selectedStatuses: TaskStatus[] = [];
  selectedPriorities: Priority[] = [];
  selectedDeveloper = '';
  selectedResponsible = '';
  
  // UI State
  isLoading = false;
  showAdvancedFilters = false;
  isMobile$ = this.breakpointObserver.observe([Breakpoints.Handset]);
  totalTasks = 0;
  filteredTaskCount = 0;
  
  // Filter Options
  statusOptions: StatusOption[] = [
    { value: 'Not Started', label: 'Not Started', color: '#757575', icon: 'radio_button_unchecked' },
    { value: 'Open', label: 'Open', color: '#2196F3', icon: 'panorama_fish_eye' },
    { value: 'In Progress', label: 'In Progress', color: '#FF9800', icon: 'schedule' },
    { value: 'On Hold', label: 'On Hold', color: '#E91E63', icon: 'pause_circle_outline' },
    { value: 'Completed', label: 'Completed', color: '#4CAF50', icon: 'check_circle' },
    { value: 'Confirmed', label: 'Confirmed', color: '#8BC34A', icon: 'verified' },
    { value: 'Overdue', label: 'Overdue', color: '#F44336', icon: 'warning' }
  ];

  priorityOptions: PriorityOption[] = [
    { value: 'P1', label: 'P1 - High', color: '#F44336', icon: 'priority_high' },
    { value: 'P2', label: 'P2 - Medium', color: '#FF9800', icon: 'drag_handle' },
    { value: 'P3', label: 'P3 - Low', color: '#4CAF50', icon: 'low_priority' }
  ];

  // Quick actions
  quickActions = [
    { icon: 'add_task', label: 'New Task', action: 'createTask', color: 'primary' },
    { icon: 'file_download', label: 'Export', action: 'exportTasks', color: 'accent' },
    { icon: 'refresh', label: 'Refresh', action: 'refreshData', color: 'warn' }
  ];

  constructor(
    private taskService: TaskService,
    private authService: AuthService,
    private router: Router,
    private dialog: MatDialog,
    private breakpointObserver: BreakpointObserver
  ) {}

  ngOnInit(): void {
    this.initializeComponent();
    this.setupSubscriptions();
    this.loadDashboardData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeComponent(): void {
    // Set initial loading state
    this.isLoading = true;
    
    // Initialize search with debouncing
    setTimeout(() => {
      if (this.searchInput) {
        // Setup search debouncing if needed
      }
    });
  }

  private setupSubscriptions(): void {
    // Subscribe to task counts for status cards
    this.taskCounts$
      .pipe(takeUntil(this.destroy$))
      .subscribe(counts => {
        this.updateStatusCards(counts);
      });

    // Subscribe to tasks for total count
    this.tasks$
      .pipe(takeUntil(this.destroy$))
      .subscribe(tasks => {
        this.filteredTaskCount = tasks.length;
        this.isLoading = false;
      });

    // Get total tasks count (unfiltered)
    this.taskService.tasks$
      .pipe(takeUntil(this.destroy$))
      .subscribe(allTasks => {
        this.totalTasks = allTasks.length;
      });
  }

  private loadDashboardData(): void {
    // Load initial data
    this.taskService.getTasks()
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.isLoading = false;
      });
  }

  private updateStatusCards(counts: {[key: string]: number}): void {
    this.statusCards = [
      {
        title: 'In Progress',
        count: counts['In Progress'] || 0,
        color: '#FF9800',
        icon: 'schedule',
        trend: this.calculateTrend('In Progress'),
        filter: { status: ['In Progress'] },
        description: 'Currently being worked on'
      },
      {
        title: 'Completed',
        count: counts['Completed'] || 0,
        color: '#4CAF50',
        icon: 'check_circle',
        trend: this.calculateTrend('Completed'),
        filter: { status: ['Completed'] },
        description: 'Successfully finished tasks'
      },
      {
        title: 'Overdue',
        count: counts['Overdue'] || 0,
        color: '#F44336',
        icon: 'warning',
        trend: this.calculateTrend('Overdue'),
        filter: { status: ['Overdue'] },
        description: 'Past due date'
      },
      {
        title: 'Confirmed',
        count: counts['Confirmed'] || 0,
        color: '#8BC34A',
        icon: 'verified',
        trend: this.calculateTrend('Confirmed'),
        filter: { status: ['Confirmed'] },
        description: 'Validated and approved'
      }
    ];
  }

  private calculateTrend(status: string): number {
    // Mock trend calculation - in real app, compare with previous period
    return Math.floor(Math.random() * 20) - 10;
  }

  public trackByTitle(index: number, card: any): string {
    return card.title;
}

  // Event Handlers
  onCardClick(filter: TaskFilter): void {
    if (filter.status) {
      this.selectedStatuses = filter.status as TaskStatus[];
      this.updateFilters();
    }
  }

  onSearchChange(): void {
    // Debounce search input
    setTimeout(() => {
      this.updateFilters();
    }, 300);
  }

  onStatusFilterChange(): void {
    this.updateFilters();
  }

  onPriorityFilterChange(): void {
    this.updateFilters();
  }

  onDeveloperFilterChange(): void {
    this.updateFilters();
  }

  onResponsibleFilterChange(): void {
    this.updateFilters();
  }

  private updateFilters(): void {
    const filter: TaskFilter = {
      search: this.searchTerm.trim() || undefined,
      status: this.selectedStatuses.length > 0 ? this.selectedStatuses : undefined,
      priority: this.selectedPriorities.length > 0 ? this.selectedPriorities : undefined,
      developer: this.selectedDeveloper.trim() || undefined,
      responsible: this.selectedResponsible.trim() || undefined
    };
    
    this.taskService.updateFilter(filter);
  }

  clearAllFilters(): void {
    this.searchTerm = '';
    this.selectedStatuses = [];
    this.selectedPriorities = [];
    this.selectedDeveloper = '';
    this.selectedResponsible = '';
    this.taskService.clearFilter();
  }

  toggleAdvancedFilters(): void {
    this.showAdvancedFilters = !this.showAdvancedFilters;
  }

  // Quick Actions
  executeQuickAction(action: string): void {
    switch (action) {
      case 'createTask':
        this.createNewTask();
        break;
      case 'exportTasks':
        this.exportTasks();
        break;
      case 'refreshData':
        this.refreshData();
        break;
    }
  }

  private createNewTask(): void {
    // Implementation for creating new task
    console.log('Create new task');
  }

  public exportTasks(): void {
    // Implementation for exporting tasks
    this.tasks$.pipe(takeUntil(this.destroy$)).subscribe(tasks => {
      this.downloadTasksAsCSV(tasks);
    });
  }

  private downloadTasksAsCSV(tasks: Task[]): void {
    const csvData = this.convertTasksToCSV(tasks);
    const blob = new Blob([csvData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tasks_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  private convertTasksToCSV(tasks: Task[]): string {
    const headers = ['ID', 'Subject', 'Status', 'Priority', 'Developer', 'Responsible', 'Due Date', 'Last Activity'];
    const csvContent = [
      headers.join(','),
      ...tasks.map(task => [
        task.id,
        `"${task.subject.replace(/"/g, '""')}"`,
        task.status,
        task.priority,
        `"${task.developer}"`,
        `"${task.responsible}"`,
        task.dueDate || '',
        task.lastActivity
      ].join(','))
    ].join('\n');
    
    return csvContent;
  }

  public refreshData(): void {
    this.isLoading = true;
    // Simulate refresh delay
    setTimeout(() => {
      this.taskService.getTasks().pipe(takeUntil(this.destroy$)).subscribe(() => {
        this.isLoading = false;
      });
    }, 1000);
  }

  // User Management
  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  // Utility Methods
  getWelcomeMessage(user: User): string {
    const hour = new Date().getHours();
    let greeting = '';
    
    if (hour < 12) greeting = 'Good morning';
    else if (hour < 18) greeting = 'Good afternoon';
    else greeting = 'Good evening';
    
    return `${greeting}, ${user.name}`;
  }

  getStatusIcon(status: string): string {
    const option = this.statusOptions.find(opt => opt.value === status);
    return option?.icon || 'help_outline';
  }

  getStatusColor(status: string): string {
    const option = this.statusOptions.find(opt => opt.value === status);
    return option?.color || '#757575';
  }

  getPriorityIcon(priority: string): string {
    const option = this.priorityOptions.find(opt => opt.value === priority);
    return option?.icon || 'help_outline';
  }

  getPriorityColor(priority: string): string {
    const option = this.priorityOptions.find(opt => opt.value === priority);
    return option?.color || '#757575';
  }
}

// Interfaces
interface StatusCard {
  title: string;
  count: number;
  color: string;
  icon: string;
  trend: number;
  filter: TaskFilter;
  description: string;
}

interface StatusOption {
  value: TaskStatus;
  label: string;
  color: string;
  icon: string;
}

interface PriorityOption {
  value: Priority;
  label: string;
  color: string;
  icon: string;
}