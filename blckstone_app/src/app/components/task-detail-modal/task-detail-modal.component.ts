import { Component, Inject, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Task, TaskStatus, Priority, WorkBreakup, FollowUp } from '../../models/task.model';
import { TaskService } from '../../services/task.service';
import { AuthService } from '../../services/auth.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-task-detail-modal',
  templateUrl: './task-detail-modal.component.html',
  styleUrls: ['./task-detail-modal.component.scss']
})
export class TaskDetailModalComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  @ViewChild('descriptionTextarea') descriptionTextarea!: ElementRef<HTMLTextAreaElement>;

  task: Task | null = null;
  taskForm: FormGroup;
  workBreakupForm: FormGroup;
  followUpForm: FormGroup;
  
  showWorkBreakupForm = false;
  showFollowUpForm = false;
  isLoading = false;
  isSaving = false;
  
  // Form options
  statusOptions: { value: TaskStatus; label: string; color: string; icon: string }[] = [
    { value: 'Not Started', label: 'Not Started', color: '#757575', icon: 'radio_button_unchecked' },
    { value: 'Open', label: 'Open', color: '#2196F3', icon: 'panorama_fish_eye' },
    { value: 'In Progress', label: 'In Progress', color: '#FF9800', icon: 'schedule' },
    { value: 'On Hold', label: 'On Hold', color: '#E91E63', icon: 'pause_circle_outline' },
    { value: 'Completed', label: 'Completed', color: '#4CAF50', icon: 'check_circle' },
    { value: 'Confirmed', label: 'Confirmed', color: '#8BC34A', icon: 'verified' }
  ];

  priorityOptions: { value: Priority; label: string; color: string }[] = [
    { value: 'P1', label: 'P1 - High Priority', color: '#F44336' },
    { value: 'P2', label: 'P2 - Medium Priority', color: '#FF9800' },
    { value: 'P3', label: 'P3 - Low Priority', color: '#4CAF50' }
  ];

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { taskId: number },
    private dialogRef: MatDialogRef<TaskDetailModalComponent>,
    private fb: FormBuilder,
    private taskService: TaskService,
    private authService: AuthService,
    private snackBar: MatSnackBar
  ) {
    this.taskForm = this.fb.group({
      subject: ['', [Validators.required, Validators.maxLength(200)]],
      status: ['', Validators.required],
      priority: ['', Validators.required],
      dueDate: [''],
      responsible: ['', Validators.required],
      developer: ['', Validators.required],
      estimatedHours: [0, [Validators.min(0), Validators.max(1000)]],
      description: ['', Validators.maxLength(1000)]
    });

    this.workBreakupForm = this.fb.group({
      hours: [0, [Validators.required, Validators.min(0.5), Validators.max(24)]],
      description: ['', [Validators.required, Validators.maxLength(500)]]
    });

    this.followUpForm = this.fb.group({
      comment: ['', [Validators.required, Validators.maxLength(1000)]]
    });
  }

  ngOnInit(): void {
    this.loadTask();
    this.setupFormWatchers();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadTask(): void {
    this.isLoading = true;
    
    this.taskService.getTaskById(this.data.taskId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (task) => {
          if (task) {
            this.task = task;
            this.populateForm(task);
          } else {
            this.showError('Task not found');
            this.dialogRef.close(false);
          }
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading task:', error);
          this.showError('Failed to load task details');
          this.isLoading = false;
        }
      });
  }

  private populateForm(task: Task): void {
    this.taskForm.patchValue({
      subject: task.subject,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate ? new Date(task.dueDate) : null,
      responsible: task.responsible,
      developer: task.developer,
      estimatedHours: task.estimatedHours || 0,
      description: task.description || ''
    });
  }

  private setupFormWatchers(): void {
    // Watch for status changes to provide helpful hints
    this.taskForm.get('status')?.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(status => {
        if (status === 'In Progress' && !this.task?.workBreakups?.length) {
          // Suggest adding work breakup when status changes to In Progress
        }
      });
  }

  // Work Breakup Methods
  addWorkBreakup(): void {
    this.showWorkBreakupForm = true;
    this.workBreakupForm.reset({ hours: 1, description: '' });
    
    // Focus on hours field after a short delay
    setTimeout(() => {
      const hoursInput = document.querySelector('input[formControlName="hours"]') as HTMLInputElement;
      hoursInput?.focus();
    }, 100);
  }

  saveWorkBreakup(): void {
    if (this.workBreakupForm.valid && this.task) {
      const currentUser = this.authService.getCurrentUser();
      const workBreakup = {
        ...this.workBreakupForm.value,
        date: new Date().toLocaleString(),
        developer: currentUser?.name || 'Unknown'
      };

      this.taskService.addWorkBreakup(this.task.id, workBreakup)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (updatedTask) => {
            if (updatedTask) {
              this.task = updatedTask;
              this.showWorkBreakupForm = false;
              this.showSuccess('Work log added successfully');
            }
          },
          error: (error) => {
            console.error('Error adding work breakup:', error);
            this.showError('Failed to add work log');
          }
        });
    } else {
      this.markFormGroupTouched(this.workBreakupForm);
    }
  }

  cancelWorkBreakup(): void {
    this.showWorkBreakupForm = false;
    this.workBreakupForm.reset();
  }

  // Follow-up Methods
  addFollowUp(): void {
    this.showFollowUpForm = true;
    this.followUpForm.reset({ comment: '' });
    
    // Focus on comment field after a short delay
    setTimeout(() => {
      const commentTextarea = document.querySelector('textarea[formControlName="comment"]') as HTMLTextAreaElement;
      commentTextarea?.focus();
    }, 100);
  }

  saveFollowUp(): void {
    if (this.followUpForm.valid && this.task) {
      const currentUser = this.authService.getCurrentUser();
      const followUp = {
        ...this.followUpForm.value,
        date: new Date().toLocaleString(),
        author: currentUser?.name || 'Unknown'
      };

      this.taskService.addFollowUp(this.task.id, followUp)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (updatedTask) => {
            if (updatedTask) {
              this.task = updatedTask;
              this.showFollowUpForm = false;
              this.showSuccess('Comment added successfully');
            }
          },
          error: (error) => {
            console.error('Error adding follow up:', error);
            this.showError('Failed to add comment');
          }
        });
    } else {
      this.markFormGroupTouched(this.followUpForm);
    }
  }

  cancelFollowUp(): void {
    this.showFollowUpForm = false;
    this.followUpForm.reset();
  }

  // Main save method
  saveTask(): void {
    if (this.taskForm.invalid) {
      this.markFormGroupTouched(this.taskForm);
      this.showError('Please fix the form errors before saving');
      return;
    }

    if (!this.task) {
      this.showError('No task data available');
      return;
    }

    this.isSaving = true;
    const formValue = this.taskForm.value;
    
    const updatedTask: Task = {
      ...this.task,
      ...formValue,
      dueDate: formValue.dueDate ? formValue.dueDate.toLocaleDateString() : undefined
    };

    this.taskService.updateTask(updatedTask)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.isSaving = false;
          this.showSuccess('Task updated successfully');
          this.dialogRef.close(true);
        },
        error: (error) => {
          console.error('Error updating task:', error);
          this.showError('Failed to update task');
          this.isSaving = false;
        }
      });
  }

  // Utility methods
  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }

  private showSuccess(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: ['success-snackbar']
    });
  }

  private showError(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 5000,
      panelClass: ['error-snackbar']
    });
  }

  hasError(formGroup: FormGroup, fieldName: string, errorType?: string): boolean {
    const field = formGroup.get(fieldName);
    if (errorType) {
      return !!(field?.hasError(errorType) && (field?.dirty || field?.touched));
    }
    return !!(field?.invalid && (field?.dirty || field?.touched));
  }

  getErrorMessage(formGroup: FormGroup, fieldName: string): string {
    const field = formGroup.get(fieldName);
    
    if (field?.hasError('required')) {
      return `${this.getFieldDisplayName(fieldName)} is required`;
    }
    
    if (field?.hasError('maxlength')) {
      const maxLength = field.getError('maxlength').requiredLength;
      return `Maximum ${maxLength} characters allowed`;
    }
    
    if (field?.hasError('min')) {
      const min = field.getError('min').min;
      return `Minimum value is ${min}`;
    }
    
    if (field?.hasError('max')) {
      const max = field.getError('max').max;
      return `Maximum value is ${max}`;
    }
    
    return '';
  }

  private getFieldDisplayName(fieldName: string): string {
    const names: { [key: string]: string } = {
      subject: 'Subject',
      status: 'Status',
      priority: 'Priority',
      responsible: 'Responsible Person',
      developer: 'Developer',
      estimatedHours: 'Estimated Hours',
      description: 'Description',
      hours: 'Hours',
      comment: 'Comment'
    };
    return names[fieldName] || fieldName;
  }

  get totalWorkHours(): number {
    return this.task?.workBreakups?.reduce((total, breakup) => total + breakup.hours, 0) || 0;
  }

  get progressPercentage(): number {
    if (!this.task?.estimatedHours || this.task.estimatedHours === 0) return 0;
    return Math.min((this.totalWorkHours / this.task.estimatedHours) * 100, 100);
  }

  getStatusOption(status: TaskStatus) {
    return this.statusOptions.find(option => option.value === status);
  }

  getPriorityOption(priority: Priority) {
    return this.priorityOptions.find(option => option.value === priority);
  }

  closeDialog(): void {
    if (this.taskForm.dirty && !this.isSaving) {
      const confirmClose = confirm('You have unsaved changes. Are you sure you want to close?');
      if (!confirmClose) return;
    }
    this.dialogRef.close(false);
  }
}