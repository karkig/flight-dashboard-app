import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { debounceTime, Subject } from 'rxjs';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

interface Flight {
  flightNumber: string;
  destination: string;
  origin?: string;
  time: string;
  status: 'On Time' | 'Delayed' | 'Cancelled' | 'Boarding' | 'Departed';
  gate?: string;
  airline?: string;
}

@Component({
  standalone: true,   // 👈 ADD THIS
  imports: [
    CommonModule,
    FormsModule,
    HttpClientModule
  ],
  selector: 'app-root',
  templateUrl: './flight-dashboard.component.html',
  styleUrls: ['./flight-dashboard.component.css']
})
export class FlightDashboardComponent implements OnInit {
  allFlights: Flight[] = [];
  filteredFlights: Flight[] = [];
  searchQuery: string = '';
  isLoading: boolean = false;
  searchSubject = new Subject<string>();

  // Replace with your actual API endpoint
  private apiUrl = 'https://your-api-endpoint.com/flights';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadFlights();
    
    // Debounce search input for better performance
    this.searchSubject.pipe(
      debounceTime(300)
    ).subscribe(query => {
      this.performAISearch(query);
    });
  }

  loadFlights() {
    this.isLoading = true;
    this.http.get<Flight[]>(this.apiUrl).subscribe({
      next: (data) => {
        this.allFlights = data;
        this.filteredFlights = data;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error fetching flights:', error);
        this.isLoading = false;
        // Fallback to mock data for demo
        this.loadMockData();
      }
    });
  }

  onSearchChange(query: string) {
    this.searchQuery = query;
    this.searchSubject.next(query);
  }

  performAISearch(query: string) {
    if (!query.trim()) {
      this.filteredFlights = this.allFlights;
      return;
    }

    const lowerQuery = query.toLowerCase();
    
    // AI-like natural language parsing
    this.filteredFlights = this.allFlights.filter(flight => {
      // Direct matches
      if (flight.flightNumber.toLowerCase().includes(lowerQuery) ||
          flight.destination.toLowerCase().includes(lowerQuery) ||
          (flight.origin && flight.origin.toLowerCase().includes(lowerQuery)) ||
          (flight.airline && flight.airline.toLowerCase().includes(lowerQuery))) {
        return true;
      }

      // Natural language queries
      if (this.matchesNaturalLanguage(flight, lowerQuery)) {
        return true;
      }

      return false;
    });
  }

  private matchesNaturalLanguage(flight: Flight, query: string): boolean {
    // Status queries
    if (query.includes('delay') || query.includes('late')) {
      return flight.status === 'Delayed';
    }
    if (query.includes('cancel')) {
      return flight.status === 'Cancelled';
    }
    if (query.includes('on time') || query.includes('ontime')) {
      return flight.status === 'On Time';
    }
    if (query.includes('boarding')) {
      return flight.status === 'Boarding';
    }
    if (query.includes('departed') || query.includes('left')) {
      return flight.status === 'Departed';
    }

    // Destination queries
    if (query.includes('to ') || query.includes('going to') || query.includes('headed to')) {
      const destination = this.extractDestination(query);
      if (destination && flight.destination.toLowerCase().includes(destination)) {
        return true;
      }
    }

    // Origin queries
    if (query.includes('from ') || query.includes('coming from')) {
      const origin = this.extractOrigin(query);
      if (origin && flight.origin && flight.origin.toLowerCase().includes(origin)) {
        return true;
      }
    }

    // Time-based queries
    if (query.includes('morning') && this.isMorning(flight.time)) return true;
    if (query.includes('afternoon') && this.isAfternoon(flight.time)) return true;
    if (query.includes('evening') && this.isEvening(flight.time)) return true;
    if (query.includes('tonight') && this.isEvening(flight.time)) return true;

    return false;
  }

  private extractDestination(query: string): string | null {
    const patterns = [/to\s+(\w+)/i, /going to\s+(\w+)/i, /headed to\s+(\w+)/i];
    for (const pattern of patterns) {
      const match = query.match(pattern);
      if (match) return match[1];
    }
    return null;
  }

  private extractOrigin(query: string): string | null {
    const patterns = [/from\s+(\w+)/i, /coming from\s+(\w+)/i];
    for (const pattern of patterns) {
      const match = query.match(pattern);
      if (match) return match[1];
    }
    return null;
  }

  private isMorning(time: string): boolean {
    const hour = parseInt(time.split(':')[0]);
    return hour >= 5 && hour < 12;
  }

  private isAfternoon(time: string): boolean {
    const hour = parseInt(time.split(':')[0]);
    return hour >= 12 && hour < 17;
  }

  private isEvening(time: string): boolean {
    const hour = parseInt(time.split(':')[0]);
    return hour >= 17 || hour < 5;
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'On Time': return 'status-ontime';
      case 'Delayed': return 'status-delayed';
      case 'Cancelled': return 'status-cancelled';
      case 'Boarding': return 'status-boarding';
      case 'Departed': return 'status-departed';
      default: return '';
    }
  }

  // Mock data for demo/testing
  private loadMockData() {
    this.allFlights = [
      { flightNumber: 'AA123', destination: 'New York', origin: 'Los Angeles', time: '08:30', status: 'On Time', gate: 'A12', airline: 'American Airlines' },
      { flightNumber: 'UA456', destination: 'London', origin: 'Chicago', time: '14:45', status: 'Boarding', gate: 'B5', airline: 'United Airlines' },
      { flightNumber: 'DL789', destination: 'Paris', origin: 'Atlanta', time: '19:20', status: 'Delayed', gate: 'C8', airline: 'Delta' },
      { flightNumber: 'BA101', destination: 'Tokyo', origin: 'San Francisco', time: '22:15', status: 'On Time', gate: 'D3', airline: 'British Airways' },
      { flightNumber: 'LH234', destination: 'Berlin', origin: 'Miami', time: '11:00', status: 'Cancelled', gate: '-', airline: 'Lufthansa' },
      { flightNumber: 'AF567', destination: 'Dubai', origin: 'Boston', time: '16:30', status: 'Departed', gate: 'E7', airline: 'Air France' }
    ];
    this.filteredFlights = this.allFlights;
  }
}
