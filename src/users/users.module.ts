import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { UsersController } from './users.controller';
import { UserProfile } from './user-profile.entity';
import { User } from './user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, UserProfile]), AuthModule],
  controllers: [UsersController],
})
export class UsersModule {}