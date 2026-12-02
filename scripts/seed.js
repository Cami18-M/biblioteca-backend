require('dotenv').config();

const dns = require('dns');
// Igual que src/config/database.js: usamos DNS de Google para que el registro SRV
// de Atlas no quede bloqueado por la red local.
dns.setServers(['8.8.8.8', '8.8.4.4']);

const mongoose = require('mongoose');
const User = require('../src/models/userModel');

const USERS = [
  {
    name: 'Administrador',
    email: 'admin@biblioteca.com',
    password: 'Admin1234',
    role: 'admin'
  },
  {
    name: 'Cliente Demo',
    email: 'cliente@biblioteca.com',
    password: 'Cliente1234',
    role: 'client'
  }
];

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Conectado a MongoDB Atlas.');

  const deleted = await User.deleteMany({});
  console.log(`Usuarios eliminados: ${deleted.deletedCount}`);

  for (const data of USERS) {
    const user = await User.create(data);
    console.log(`Usuario creado: ${user.email} (rol: ${user.role})`);
  }

  console.log('\n--- Credenciales para iniciar sesión ---');
  for (const u of USERS) {
    console.log(`  ${u.email}  /  ${u.password}  [${u.role}]`);
  }

  await mongoose.disconnect();
  console.log('\nSeed completado.');
}

run().catch(async (err) => {
  console.error('Error durante el seed:', err.message);
  try {
    await mongoose.disconnect();
  } catch (_) {
    /* ignorar */
  }
  process.exit(1);
});
