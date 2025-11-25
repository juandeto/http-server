const net = require('net');

function createServer(handleRequest) {
  const server = net.createServer();

  server.on('connection', handleConnection);

  function handleConnection(socket) {
    console.log('Connection established');
    let request = {};
    let headers = {};
    let response = '';

    socket.on('data', handleIncomingData);
    function handleIncomingData(data) {
      console.log('Received data:', data.toString());
      handleRequest({ request, response });
    }
  }

  return {
    listen: function (port) {
      server.listen(port, () => {
        console.log(`Server listening on port ${port}`);
      });
    },
  };
}

module.exports = { createServer };
