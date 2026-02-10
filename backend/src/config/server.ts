import 'dotenv/config';
import App from './app';

const PORT = process.env.PORT || 3001;

function main() {
  const app = new App();
  app.start(PORT);
}

main();
