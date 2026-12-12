import { Body, Controller, Get, NotFoundException, Patch, Req, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthRequest } from '../auth/jwt-auth.guard';
import { UpdateProfileDto } from './update-profile.dto';
import { UserProfile } from './user-profile.entity';
import { User } from './user.entity';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(UserProfile) private readonly profiles: Repository<UserProfile>,
  ) {}

  @Get('me')
  me(@Req() req: AuthRequest) {
    return this.view(req.user.sub);
  }

  @Patch('me')
  async update(@Body() dto: UpdateProfileDto, @Req() req: AuthRequest) {
    const { name, ...fields } = dto;
    if (name) await this.users.update(req.user.sub, { name });
    if (Object.keys(fields).length > 0) {
      const existing = await this.profiles.findOneBy({ user: { id: req.user.sub } });
      if (existing) {
        await this.profiles.update(existing.id, fields);
      } else {
        await this.profiles.save({ user: { id: req.user.sub }, ...fields });
      }
    }
    return this.view(req.user.sub);
  }

  private async view(id: string) {
    const user = await this.users.findOne({ where: { id }, relations: { role: true } });
    if (!user) throw new NotFoundException('User not found');
    const profile = await this.profiles.findOneBy({ user: { id } });
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role.name,
      profile: {
        program: profile?.program ?? null,
        yearLevel: profile?.yearLevel ?? null,
        bio: profile?.bio ?? null,
        avatarUrl: profile?.avatarUrl ?? null,
      },
    };
  }
}