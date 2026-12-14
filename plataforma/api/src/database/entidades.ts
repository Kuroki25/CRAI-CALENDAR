import { Auditoria } from '../comun/auditoria/auditoria.entity.js';
import { PermisoAplicacion } from '../comun/usuarios/permiso-aplicacion.entity.js';
import { Usuario } from '../comun/usuarios/usuario.entity.js';
import { Area } from '../calendarios/catalogo/area.entity.js';
import { Funcionario } from '../calendarios/catalogo/funcionario.entity.js';
import { Servicio } from '../calendarios/catalogo/servicio.entity.js';

export const ENTIDADES = [Usuario, PermisoAplicacion, Auditoria, Area, Funcionario, Servicio];
