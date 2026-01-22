import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { EmployeesService } from './employees/employees.service';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const employeesService = app.get(EmployeesService);

  try {
    await employeesService.seedEmployees();
    console.log('Database seeded successfully!');
  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await app.close();
  }
}

seed();
