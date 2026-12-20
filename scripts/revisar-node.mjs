const [mayor, menor] = process.versions.node.split('.').map(Number);
if (mayor !== 24 || menor < 15) {
  console.error(`Este proyecto usa Node 24 y tienes activo ${process.version}.\nEjecuta "nvm use 24" (o "nvm install 24" si no lo tienes) y vuelve a intentarlo.`);
  process.exit(1);
}
