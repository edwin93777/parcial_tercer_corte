import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { Rol } from '../common/enums/rol.enum';
import { Usuario } from './entities/usuario.entity';

@Injectable()
export class UsuariosSeedService implements OnModuleInit {
  private readonly logger = new Logger(UsuariosSeedService.name);

  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
    private readonly configService: ConfigService,
  ) {}

  async onModuleInit(): Promise<void> {
    const adminNombre = this.configService.get<string>(
      'ADMIN_NOMBRE',
      'Administrador',
    );
    const adminEmail = this.configService.get<string>('ADMIN_EMAIL');
    const adminPassword = this.configService.get<string>('ADMIN_PASSWORD');

    if (!adminEmail || !adminPassword) {
      this.logger.warn(
        'Semilla de administrador omitida: ADMIN_EMAIL o ADMIN_PASSWORD no están definidos en .env',
      );
      return;
    }

    const existingAdmin = await this.usuarioRepository.findOne({
      where: [{ email: adminEmail }, { rol: Rol.ADMIN }],
    });

    if (existingAdmin) {
      return;
    }

    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    const admin = this.usuarioRepository.create({
      nombre: adminNombre,
      email: adminEmail,
      password: hashedPassword,
      rol: Rol.ADMIN,
      activo: true,
    });

    await this.usuarioRepository.save(admin);
    this.logger.log(`Usuario administrador inicial creado: ${adminEmail}`);
  }
}
