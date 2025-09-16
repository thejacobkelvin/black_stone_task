import { Component, Input, Output, EventEmitter } from '@angular/core';
import { trigger, state, style, transition, animate } from '@angular/animations';

@Component({
  selector: 'app-task-card',
  templateUrl: './task-card.component.html',
  styleUrls: ['./task-card.component.scss'],
  animations: [
    trigger('cardHover', [
      state('default', style({
        transform: 'translateY(0) scale(1)',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
      })),
      state('hover', style({
        transform: 'translateY(-4px) scale(1.02)',
        boxShadow: '0 8px 25px rgba(0,0,0,0.15)'
      })),
      transition('default <=> hover', animate('200ms ease-in-out'))
    ]),
    trigger('trendAnimation', [
      transition(':enter', [
        style({ opacity: 0, transform: 'scale(0.5)' }),
        animate('300ms ease-out', style({ opacity: 1, transform: 'scale(1)' }))
      ])
    ])
  ]
})
export class TaskCardComponent {
  @Input() title = '';
  @Input() count = 0;
  @Input() color = '#2196F3';
  @Input() icon = 'info';
  @Input() trend = 0;
  @Input() description = '';
  @Input() isLoading = false;
  @Input() showTrend = true;
  @Input() clickable = true;
  
  @Output() cardClick = new EventEmitter<void>();

  isHovered = false;

  onClick(): void {
    if (this.clickable && !this.isLoading) {
      this.cardClick.emit();
    }
  }

  onMouseEnter(): void {
    this.isHovered = true;
  }

  onMouseLeave(): void {
    this.isHovered = false;
  }

  get trendIcon(): string {
    if (this.trend > 0) return 'trending_up';
    if (this.trend < 0) return 'trending_down';
    return 'trending_flat';
  }

  get trendColor(): string {
    if (this.trend > 0) return '#4CAF50';
    if (this.trend < 0) return '#F44336';
    return '#757575';
  }

  get trendText(): string {
    if (this.trend === 0) return 'No change';
    const direction = this.trend > 0 ? 'increase' : 'decrease';
    return `${Math.abs(this.trend)}% ${direction}`;
  }

  get cardState(): string {
    return this.isHovered ? 'hover' : 'default';
  }
}