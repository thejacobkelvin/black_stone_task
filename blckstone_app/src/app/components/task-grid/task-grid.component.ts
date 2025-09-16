import { Component, OnInit, OnDestroy, ViewChild, AfterViewInit } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatSort } from '@angular/material/sort';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatDialog } from '@angular/material/dialog';
import { Subject, fromEvent } from 'rxjs';
import { takeUntil, debounceTime } from 'rxjs/operators';
import { Task, TaskStatus, Priority } from '../../models/task.model';
import { TaskService } from '../../services/task.service';
import { TaskDetailModalComponent } from '../task-detail-modal/task-detail-modal.component';
import { SelectionModel } from '@angular/cdk/collections';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { animate, state, style, transition, trigger } from '@angular/animations';

@Component({
  selector: 'app-task-grid',
  templateUrl: './task-grid.component.html',
  styleUrls: ['./task-grid.component.scss'],
  animations: [
    trigger('rowAnimation', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(-10px)' }),
        animate('200ms ease-in', style({ opacity: 1, transform: 'translateY(0)' }))
      ]),
      transition(':leave', [
        animate('200ms ease-out', style({ opacity: 0, transform: 'translateY(-10px)' }))
      ])
    ]),
    trigger('detailExpand', [
      state('collapsed', style({ height: '0px', minHeight: '0' })),
      state('expanded', style({ height: '*' })),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)'))
    ])
  ]
})
export class TaskGridComponent implements OnInit, OnDestroy, AfterViewInit {
  private destroy$ = new Subject<void>();
  
  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  // Table configuration
  displayedColumns: string[] = [
    'select', 'id', 'status', 'priority', 'subject', 'responsible', 
    'developer', 'dueDate', 'lastActivity', 'actions'
  ];
  
  mobileColumns: string[] = ['select', 'id', 'subject', 'status', 'actions'];
  
  dataSource = new MatTableDataSource<Task>();
  selection = new SelectionModel<Task>(true, []);
  
  // UI State
  isLoading = false;
  expandedElement: Task | null = null;
  isMobile$ = this.breakpointObserver.observe([Breakpoints.Handset]);
  
  // Pagination
  pageSize = 25;
  pageSizeOptions = [10, 25, 50, 100];
  totalTasks = 0;

  constructor(
    private taskService: TaskService,
    private dialog: MatDialog,
    private breakpointObserver: BreakpointObserver
  ) {}

  ngOnInit(): void {
    this.loadTasks();
    this.setupMobileView();
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.dataSource.paginator = this.paginator;
    this.setupCustomSort();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadTasks(): void {
    this.isLoading = true;
    
    this.taskService.getTasks()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (tasks) => {
          this.dataSource.data = tasks;
          this.totalTasks = tasks.length;
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading tasks:', error);
          this.isLoading = false;
        }
      });
  }

  onGridReady(event: any) {
    // Handle the event
  }

  private setupMobileView(): void {
    this.isMobile$.pipe(takeUntil(this.destroy$)).subscribe(isMobile => {
      this.displayedColumns = isMobile.matches ? this.mobileColumns : [
        'select', 'id', 'status', 'priority', 'subject', 'responsible', 
        'developer', 'dueDate', 'lastActivity', 'actions'
      ];
    });
  }

  private setupCustomSort(): void {
    this.dataSource.sortingDataAccessor = (task: Task, property: string) => {
      switch (property) {
        case 'priority':
          return this.getPriorityWeight(task.priority);
        case 'status':
          return this.getStatusWeight(task.status);
        case 'dueDate':
          return task.dueDate ? new Date(task.dueDate).getTime() : 0;
        case 'lastActivity':
          return new Date(task.lastActivity).getTime();
        default:
          return (task as any)[property];
      }
    };
  }

  private getPriorityWeight(priority: Priority): number {
    switch (priority) {
      case 'P1': return 3;
      case 'P2': return 2;
      case 'P3': return 1;
      default: return 0;
    }
  }

  private getStatusWeight(status: TaskStatus): number {
    const weights = {
      'Overdue': 7,
      'In Progress': 6,
      'Open': 5,
      'Not Started': 4,
      'On Hold': 3,
      'Completed': 2,
      'Confirmed': 1
    };
    return weights[status] || 0;
  }

  // Task actions
  openTaskDetail(task: Task): void {
    const dialogRef = this.dialog.open(TaskDetailModalComponent, {
      width: '900px',
      maxWidth: '95vw',
      maxHeight: '95vh',
      data: { taskId: task.id },
      disableClose: false,
      autoFocus: false,
      restoreFocus: false
    });

    dialogRef.afterClosed()

  }


  isAllSelected() {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected === numRows;
  }
  
  isSomeSelected() {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected > 0 && numSelected < numRows;
  }
  
  masterToggle() {
    if (this.isAllSelected()) {
      this.selection.clear();
    } else {
      this.dataSource.data.forEach(row => this.selection.select(row));
    }
  }
}