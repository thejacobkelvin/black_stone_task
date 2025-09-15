import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Task, TaskStatus, Priority } from '../../models/task.model';

@Component({
  selector: 'app-task-detail-modal',
  templateUrl: './task-detail-modal.component.html',
  styleUrls: ['./task-detail-modal.component.scss']
})
export class TaskDetailModalComponent implements OnInit {
  taskForm: FormGroup;
  isEditMode: boolean;
  
  // Define options for your form dropdowns
  statusOptions: TaskStatus[] = ['Not Started', 'Open', 'In Progress', 'On Hold', 'Completed', 'Confirmed', 'Overdue'];
  priorityOptions: Priority[] = ['P1', 'P2', 'P3'];

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<TaskDetailModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { task: Task | null } // Allow null for new tasks
  ) {
    this.isEditMode = !!data.task;

    this.taskForm = this.fb.group({
      id: [null], // Keep ID for updates
      subject: ['', Validators.required],
      status: [null, Validators.required],
      priority: [null, Validators.required],
      developer: ['', Validators.required],
      responsible: ['', Validators.required],
      dueDate: [null],
      lastActivity: [new Date().toISOString()] // Automatically set this
    });
  }

  ngOnInit(): void {
    if (this.isEditMode && this.data.task) {
      // If editing, populate the form with existing task data
      this.taskForm.patchValue(this.data.task);
    }
  }

  onSave(): void {
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched(); // Show validation errors
      return;
    }
    // Close the dialog and pass the form data back to the parent
    this.dialogRef.close(this.taskForm.value);
  }

  onCancel(): void {
    this.dialogRef.close(); // Close without sending data
  }
}