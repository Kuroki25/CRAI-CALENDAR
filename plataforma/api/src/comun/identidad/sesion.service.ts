import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { Usuario } from '../usuarios/usuario.entity.js';
import type { Actor } from './actor.js';
import { verificarClave } from './clave.js';

const MENSAJE_INGRESO = 'Correo o contraseña incorrectos.';

/**
 * Proveedor local de identidad. Se reemplaza por el SSO institucional cuando
 * la Dirección de Tecnología lo defina (Q-007); el resto de la aplicación solo
 * conoce `Actor` y la cookie de sesión.
 */
@Injectable()
export class SesionService {
  constructor(
    @InjectRepository(Usuario) private readonly usuarios: Repository<Usuario>,
    private readonly jwt: JwtService,
  ) {}

  async ingresar(correo: string, clave: string): Promise<{ token: string; actor: Actor }> {
    const u = await this.usuarios
      .createQueryBuilder('u')
      .addSelect('u.claveHash')
      .where('lower(u.correo) = lower(:correo)', { correo: correo.trim() })
      .getOne();
    // Se verifica siempre una clave para no revelar por tiempo si el correo existe.
    const ok = await verificarClave(clave, u?.claveHash ?? 'scrypt$16384$AAAAAAAAAAAAAAAAAAAAAA==$AAAA');
    if (!u || !u.activo || !ok) throw new UnauthorizedException(MENSAJE_INGRESO);
    const actor = await this.actorDe(u.id);
    if (!actor) throw new UnauthorizedException(MENSAJE_INGRESO);
    const token = await this.jwt.signAsync({ sub: u.id });
    return { token, actor };
  }

  /** Lee permisos frescos en cada petición: un permiso retirado aplica de inmediato. */
  async actorDe(usuarioId: string): Promise<Actor | null> {
    const u = await this.usuarios.findOne({ where: { id: usuarioId, activo: true }, relations: { permisos: true } });
    if (!u) return null;
    const roles: Actor['roles'] = {};
    for (const p of u.permisos) roles[p.aplicacion] = p.rol;
    return { usuarioId: u.id, nombre: u.nombre, correo: u.correo, roles };
  }

  async actorDesdeToken(token: string | undefined): Promise<Actor | null> {
    if (!token) return null;
    try {
      const { sub } = await this.jwt.verifyAsync<{ sub: string }>(token);
      return await this.actorDe(sub);
    } catch {
      return null;
    }
  }
}
