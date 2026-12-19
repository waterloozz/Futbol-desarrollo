export function ok(res, data, estado = 200) {
  return res.status(estado).json({ data });
}

export function listado(res, data, meta) {
  return res.status(200).json({ data, meta });
}

export function fallo(res, estado, error, errores) {
  const cuerpo = { error };
  if (errores) cuerpo.errores = errores;
  return res.status(estado).json(cuerpo);
}

export function sinContenido(res) {
  return res.status(204).end();
}
