const net = require('net');

function TCPServer() {
  this.server = null;
  this.port = null;
  this.handleRequest = null;
}

TCPServer.prototype.createServer = function createServer(handleRequest) {
  this.server = net.createServer();
  this.handleRequest = handleRequest;

  this.server.on('connection', handleConnection.bind(this));
  console.log('Server created');

  function handleConnection(socket) {
    socket.on('data', (data) => handleData.apply(this, [data, socket]));
  }

  function handleData(chunk, socket) {
    console.log('Received chunk:', chunk.toString());
    if (this.handleRequest) {
      this.handleRequest(chunk, socket);
    } else {
      console.log('No handleRequest function defined');
    }
  }
};

TCPServer.prototype.listen = function listen(port) {
  this.port = port;
  this.server.listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });
};

module.exports = { TCPServer };
