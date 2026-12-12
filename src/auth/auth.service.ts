import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { Role } from '../roles/role.entity';
import { User } from '../users/user.entity';
import { LoginDto } from './login.dto';
import { RegisterDto } from './register.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(Role) private readonly roles: Repository<Role>,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase();
    if (await this.users.existsBy({ email })) {
      throw new ConflictException('Email is already registered');
    }
    const role = await this.roles.findOneByOrFail({ name: 'student' });
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.users.save({ name: dto.name, email, passwordHash, role });
        const accessToken = await this.jwt.signAsync({ sub: user.id, role: role.name });
    return { id: user.id, name: user.name, email: user.email, role: role.name, accessToken };
  }

  async login(dto: LoginDto) {
    const user = await this.users.findOne({
      where: { email: dto.email.toLowerCase() },
      select: { id: true, passwordHash: true, role: { name: true } },
      relations: { role: true },
    });
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Wrong email or password');
    }
    const accessToken = await this.jwt.signAsync({ sub: user.id, role: user.role.name });
    return { accessToken };
  }
}