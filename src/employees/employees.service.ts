import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Employee } from './employee.entity';

export interface EmployeesQuery {
  search?: string;
  minSalary?: number;
  maxSalary?: number;
  page?: number;
  limit?: number;
}

export interface EmployeesResponse {
  data: Employee[];
  total: number;
  page: number;
  limit: number;
}

@Injectable()
export class EmployeesService {
  constructor(
    @InjectRepository(Employee)
    private employeesRepository: Repository<Employee>,
  ) {}

  async findAll(query: EmployeesQuery): Promise<EmployeesResponse> {
    const { search, minSalary, maxSalary, page = 1, limit = 10 } = query;

    const queryBuilder =
      this.employeesRepository.createQueryBuilder('employee');

    // Apply search filter
    if (search) {
      queryBuilder.where('employee.name LIKE :search', {
        search: `%${search}%`,
      });
    }

    // Apply salary filters
    if (minSalary !== undefined) {
      if (search) {
        queryBuilder.andWhere('employee.salary >= :minSalary', { minSalary });
      } else {
        queryBuilder.where('employee.salary >= :minSalary', { minSalary });
      }
    }

    if (maxSalary !== undefined) {
      if (search || minSalary !== undefined) {
        queryBuilder.andWhere('employee.salary <= :maxSalary', { maxSalary });
      } else {
        queryBuilder.where('employee.salary <= :maxSalary', { maxSalary });
      }
    }

    // Get total count
    const total = await queryBuilder.getCount();

    // Apply pagination
    const offset = (page - 1) * limit;

    queryBuilder.skip(offset).take(limit);

    const data = await queryBuilder.getMany();

    return {
      data,
      total,
      page,
      limit,
    };
  }

  async create(employeeData: {
    name: string;
    role: string;
    salary: number;
  }): Promise<Employee> {
    const { name, role, salary } = employeeData;

    // Validation
    if (!name || name.trim() === '') {
      throw new BadRequestException('Name is required');
    }

    if (!role || role.trim() === '') {
      throw new BadRequestException('Role is required');
    }

    if (!salary || salary <= 0) {
      throw new BadRequestException('Salary must be greater than 0');
    }

    const employee = this.employeesRepository.create({
      name: name.trim(),
      role: role.trim(),
      salary,
    });

    return this.employeesRepository.save(employee);
  }

  async seedEmployees(): Promise<void> {
    const count = await this.employeesRepository.count();
    if (count > 0) return; // Already seeded

    const sampleEmployees = [
      { name: 'John Doe', role: 'Software Engineer', salary: 75000 },
      { name: 'Jane Smith', role: 'Project Manager', salary: 85000 },
      { name: 'Bob Johnson', role: 'Designer', salary: 65000 },
    ];

    await this.employeesRepository.save(sampleEmployees);
  }
}
