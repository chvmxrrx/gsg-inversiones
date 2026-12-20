'use server';

import type { DatosUsuarioEdicion, DatosUsuarioNuevo, Usuario, UsuarioConClave } from '@/contrato';
import { refresh } from 'next/cache';
import { llamarConSesion } from '../api';
import { intentar } from '../resultado';
import type { Resultado } from '../tipos';

// La API valida los datos y comprueba el permiso en cada llamada.

export async function crearUsuario(datos: DatosUsuarioNuevo): Promise<Resultado<UsuarioConClave>> {
  const resultado = await intentar(() => llamarConSesion<UsuarioConClave>('/usuarios', { metodo: 'POST', cuerpo: datos }));
  refresh();
  return resultado;
}

export async function editarUsuario(id: string, datos: DatosUsuarioEdicion): Promise<Resultado<Usuario>> {
  const resultado = await intentar(() => llamarConSesion<Usuario>(`/usuarios/${encodeURIComponent(id)}`, { metodo: 'PATCH', cuerpo: datos }));
  refresh();
  return resultado;
}

export async function entregarClave(id: string): Promise<Resultado<UsuarioConClave>> {
  const resultado = await intentar(() => llamarConSesion<UsuarioConClave>(`/usuarios/${encodeURIComponent(id)}/clave-temporal`, { metodo: 'POST' }));
  refresh();
  return resultado;
}
