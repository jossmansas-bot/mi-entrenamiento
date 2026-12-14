# Mi Entrenamiento

Aplicación web adaptable e instalable (PWA) para registrar rutinas, series, cargas, descansos e historial.

## Desarrollo

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Sincronización entre dispositivos

1. Crea un proyecto en Supabase.
2. Copia Project URL y anon/public key en `.env.local` (y en las variables de entorno de Vercel).
3. Ejecuta `supabase/schema.sql` en SQL Editor.
4. En Authentication > URL Configuration agrega el dominio de producción y el de preview.

Sin Supabase configurado, la aplicación funciona en modo local de demostración y guarda datos en el navegador del dispositivo. Para sincronizar entre celulares es obligatorio configurar Supabase y usar una cuenta.

## Despliegue

Importa este repositorio en Vercel. Framework: Vite. Build: `npm run build`. Output: `dist`.
