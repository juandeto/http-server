const net = require('net');

// You can use print statements as follows for debugging, they'll be visible when running tests.
console.log('Logs from your program will appear here!');

const acceptedMethods = ['GET', 'POST'];

// TODO: Uncomment the code below to pass the first stage
const server = net.createServer((socket) => {
  console.log('Conexion recibida');
});

server.on('error', (err) => {
  console.error(err);
  throw err;
});

server.listen(4221, 'localhost', () => {
  console.log('Listening on por 4221');
});

server.on('connection', (socket) => {
  let buf = '';
  socket.on('data', (chunk) => {
    buf += chunk.toString();
    console.log('buf: ', buf);

    const requestArr = buf.split('\r\n');

    const reqLine = requestArr[0];

    console.log('requestArr: ', requestArr);
    console.log('reqLine', reqLine);

    const [method, path, httpVersion] = reqLine.split(' ');

    if (!acceptedMethods.includes(method)) {
      throw Error('Method not accepted');
    }

    const arrVersion = httpVersion.split('/');
    const [major, _minor] = arrVersion[1].split('.')[1];

    if (arrVersion[0] !== 'HTTP') {
      throw Error('Wrong version line');
    }

    if (!Number.isNaN(major) && (Number(major) < 0 || Number(major) > 2)) {
      throw Error('Wrong HTTP version');
    }

    if (path != '/') {
      let response = 'HTTP/1.1 404 Not Found\r\n';
      socket.write(response);
      socket.end();
      return;
    }

    const response =
      'HTTP/1.1 200 OK\r\n' +
      'Content-Length: 6\r\n' +
      'Content-Type: text/plain\r\n' +
      '\r\n' +
      'Hola!\n';

    socket.write(response);
    socket.end();
  });
});
