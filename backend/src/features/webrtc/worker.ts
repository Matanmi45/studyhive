import mediasoup from 'mediasoup';

async function runMediasoupWorker() {
  const worker = await mediasoup.createWorker({
    logLevel: 'debug', // Options: 'debug', 'warn', 'error', 'none'
    logTags: ['info', 'ice', 'dtls'],
    rtcMinPort: 10000,
    rtcMaxPort: 10100
  });

  worker.on('died', () => {
    console.error('mediasoup worker died, exiting in 2 seconds... [pid:%d]', worker.pid);
    setTimeout(() => process.exit(1), 2000);
  });

  console.log('Worker created [pid:%d]', worker.pid);
  return worker;
}
