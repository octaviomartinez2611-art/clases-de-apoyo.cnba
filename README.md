# Clases de apoyo CNBA

Página con los horarios de clases de apoyo del Colegio Nacional de Buenos Aires. Se publica con GitHub Pages.

## Datos

Los horarios viven en `data.json` (un archivo aparte, no hay que tocar el HTML). Cada registro tiene:

- `materia`, `años`, `dia`, `horario`, `lugar`, `profesor`, `observaciones`, `aulaVirtual`

## Cómo actualizar los horarios

1. Editar `data.json` a mano (es un array de objetos JSON).
2. Validar: `node validate.js` (debe decir "Todo OK" y salir con código 0).
3. Subir los cambios a la rama principal (`git add data.json && git commit -m "..." && git push`). GitHub Pages despliega automáticamente.

## Validación

`validate.js` chequea que el JSON sea válido, que tenga los campos requeridos, que los días sean válidos, que el horario tenga formato `HH:MM a HH:MM` y que no haya registros duplicados exactos.

Ejemplo de uso:

```
node validate.js
```

## Datos de origen

Datos publicados por el Colegio (nov-2026).
