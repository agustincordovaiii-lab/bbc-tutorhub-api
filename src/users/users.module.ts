import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { Feedback } from '../feedback/feedback.entity';
import { TutorsController } from './tutors.controller';
import { UsersController } from './users.controller';
import { UserProfile } from './user-profile.entity';
import { User } from './user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, UserProfile, Feedback]), AuthModule],
  controllers: [UsersController, TutorsController],
})
export class UsersModule {}