import { Injectable, OnModuleInit } from '@nestjs/common';
import { DataSource, EntityTarget } from 'typeorm';
import { Role } from '../roles/role.entity';
import { EnrollmentStatus } from '../enrollments/enrollment-status.entity';
import { BookingStatus } from '../bookings/booking-status.entity';
import { PaymentStatus } from '../payments/payment-status.entity';
import { PaymentMethod } from '../payments/payment-method.entity';

@Injectable()
export class SeedService implements OnModuleInit {
  constructor(private readonly dataSource: DataSource) {}

  async onModuleInit() {
    await this.seed(Role, ['student', 'tutor', 'admin']);
    await this.seed(EnrollmentStatus, ['active', 'completed', 'dropped']);
    await this.seed(BookingStatus, ['scheduled', 'cancelled', 'completed']);
    await this.seed(PaymentStatus, ['pending', 'paid', 'failed', 'refunded']);    
    await this.seed(PaymentMethod, ['cash', 'gcash', 'bank_transfer']);
  }

  private async seed(entity: EntityTarget<{ name: string }>, names: string[]) {
    const repo = this.dataSource.getRepository(entity);
    for (const name of names) {
      if (!(await repo.existsBy({ name }))) {
        await repo.save({ name });
      }
    }
  }
}