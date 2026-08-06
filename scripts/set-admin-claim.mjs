// Script local de un solo uso: asigna el custom claim `role: admin` a tu cuenta de
// Firebase Auth (creada a mano en la consola). No se despliega ni queda expuesto como
// endpoint HTTP — correlo una vez desde tu máquina con:
//
//   node scripts/set-admin-claim.mjs tu-email@ejemplo.com [ruta-al-service-account.json]
//
// El JSON de service account sale de Firebase Console > Project Settings > Service
// accounts > Generate new private key. Nunca se commitea (ver .gitignore).

import { readFileSync } from 'node:fs';
import { cert, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const email = process.argv[2];
const keyPath = process.argv[3] ?? './service-account.json';

if (!email) {
  console.error('Uso: node scripts/set-admin-claim.mjs tu-email@ejemplo.com [ruta-al-service-account.json]');
  process.exit(1);
}

const serviceAccount = JSON.parse(readFileSync(keyPath, 'utf-8'));
initializeApp({ credential: cert(serviceAccount) });

const user = await getAuth().getUserByEmail(email);
await getAuth().setCustomUserClaims(user.uid, { role: 'admin' });

console.log(`Listo: ${email} (uid ${user.uid}) ahora tiene el claim role=admin.`);
console.log('Si ya estabas logueado en la app, cerrá sesión y volvé a entrar para que tome efecto.');
