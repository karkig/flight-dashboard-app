import { bootstrapApplication } from '@angular/platform-browser';
import { FlightDashboardComponent } from './app/flight-dashboard.component';
import { config } from './app/app.config.server';

const bootstrap = () => bootstrapApplication(FlightDashboardComponent, config);

export default bootstrap;
