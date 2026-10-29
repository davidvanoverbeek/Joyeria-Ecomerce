import { Component, inject, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { HomeService } from '@app/core/services/home.service';

@Component({
  selector: 'app-home',
  imports: [CommonModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit, OnDestroy {
  private homeService = inject(HomeService);
  private destroy$ = new Subject<void>();

  homeData = signal<any>(null);
  currentSlide = signal<number>(0);
  private intervalId: any;

  ngOnInit(): void {
    this.homeService.getHomeContent()
      .pipe(takeUntil(this.destroy$))
      .subscribe(res => {
        this.homeData.set(res);
        this.intervalId = setInterval(() => this.nextSlide(), 5000);
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();

    if (this.intervalId) clearInterval(this.intervalId);
  }

  setSlide(i: number) { this.currentSlide.set(i) }
  nextSlide() { this.currentSlide.update(c => (c + 1) % (this.homeData()?.slides?.length || 1)); }
  prevSlide() { this.currentSlide.update(c => (c - 1 + (this.homeData()?.slides?.length || 1)) % (this.homeData()?.slides?.length || 1)); }
}
