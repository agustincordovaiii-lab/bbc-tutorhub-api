import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { Role } from './roles/role.entity';
import { User } from './users/user.entity';
import { UserProfile } from './users/user-profile.entity';
import { Course } from './courses/course.entity';
import { Lesson } from './courses/lesson.entity';
import { EnrollmentStatus } from './enrollments/enrollment-status.entity';
import { Enrollment } from './enrollments/enrollment.entity';
import { LessonProgress } from './enrollments/lesson-progress.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        url: config.get<string>('DATABASE_URL'),
        autoLoadEntities: true,
        synchronize: true, // development only
      }),
    }),
    TypeOrmModule.forFeature([
      Role, User, UserProfile, Course, Lesson,
      EnrollmentStatus, Enrollment, LessonProgress,
    ]),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}