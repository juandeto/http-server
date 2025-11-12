const net = require('net');

// You can use print statements as follows for debugging, they'll be visible when running tests.
console.log('Logs from your program will appear here!');

// TODO: Uncomment the code below to pass the first stage
const server = net.createServer((socket) => {
  console.log('Conexion recibida');

  const response =
    'HTTP/1.1 200 OK\r\n' +
    'Content-Length: 5\r\n' +
    'Content-Type: text/plain\r\n' +
    '\r\n' +
    'Hola!\n';

  socket.write(response);
  socket.end();
});

server.on('error', (err) => {
  throw err;
});

server.listen(4221, 'localhost', () => {
  console.log('Listening on por 4221');
});
