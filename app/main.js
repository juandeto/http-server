const net = require('net');
const fs = require('fs');

function createServer(handleRequest) {
  const server = net.createServer();

  server.on('connection', handleConnection);

  function handleConnection(socket) {
    console.log('Connection established');
    let reqHeader = '';
    let responseHeaders = {};

    socket.once('readable', handleIncomingData);

    function handleIncomingData() {
      let reqBuffer = new Buffer(' ');
      let buffer;

      while (true) {
        buffer = socket.read();

        if (buffer === null) break;

        reqBuffer = Buffer.concat([reqBuffer, buffer]);

        let marker = reqBuffer.indexOf('\r\n\r\n');
        if (marker !== -1) {
          // If we reached \r\n\r\n, there could be data after it. Take note.
          let remaining = reqBuffer.slice(marker + 4);

          // The header is everything we read, up to and not including \r\n\r\n
          reqHeader = reqBuffer.slice(0, marker).toString();

          // This pushes the extra data we read back to the socket's readable stream
          socket.unshift(remaining);
          break;
        }
      }

      const reqHeaders = reqHeader.split('\r\n');
      const reqLine = reqHeaders?.[0].split(' ').filter(Boolean);

      const headers = reqHeaders.slice(1).reduce((acc, currentHeader) => {
        const [key, value] = currentHeader.split(':');
        return {
          ...acc,
          [key.trim().toLowerCase()]: value.trim(),
        };
      }, {});

      console.log('reqLine:', reqLine);

      // This object will be sent to the handleRequest callback.
      const request = {
        method: reqLine[0],
        url: reqLine[1],
        httpVersion: reqLine[2].split('/')[1],
        headers,
        // The user of this web server can directly read from the socket to get the request body
        // socket,
      };

      let status = 200;
      let statusText = 'OK';
      let headersSent = false;
      let isChunked = false;

      function sendHeaders() {
        // Only do this once :)
        if (!headersSent) {
          headersSent = true;
          // Add the date header
          setHeader('date', new Date().toGMTString());
          // Send the status line
          socket.write(`HTTP/1.1 ${status} ${statusText}\r\n`);
          // Send each following header
          Object.keys(responseHeaders).forEach((headerKey) => {
            socket.write(`${headerKey}: ${responseHeaders[headerKey]}\r\n`);
          });
          // Add the final \r\n that delimits the response headers from body
          socket.write('\r\n');
        }
      }
      function setHeader(key, value) {
        responseHeaders[key.toLowerCase()] = value;
      }

      const response = {
        write(chunk) {
          if (!headersSent) {
            // If there's no content-length header, then specify Transfer-Encoding chunked
            if (!responseHeaders['content-length']) {
              isChunked = true;
              setHeader('transfer-encoding', 'chunked');
            }
            sendHeaders();
          }
          if (isChunked) {
            const size = chunk.length.toString(16);
            socket.write(`${size}\r\n`);
            socket.write(chunk);
            socket.write('\r\n');
          } else {
            socket.write(chunk);
          }
        },
        end(chunk) {
          if (!headersSent) {
            // We know the full length of the response, let's set it
            if (!responseHeaders['content-length']) {
              // Assume that chunk is a buffer, not a string!
              setHeader('content-length', chunk ? chunk.length : 0);
            }
            sendHeaders();
          }
          if (isChunked) {
            if (chunk) {
              const size = chunk.length.toString(16);
              socket.write(`${size}\r\n`);
              socket.write(chunk);
              socket.write('\r\n');
            }
            socket.end('0\r\n\r\n');
          } else {
            socket.end(chunk);
          }
        },
        setHeader,
        setStatus(newStatus, newStatusText) {
          (status = newStatus), (statusText = newStatusText);
        },
        json(data) {
          if (headersSent) {
            throw new Error('Headers sent, cannot proceed to send JSON');
          }
          const json = JSON.stringify(data);
          setHeader('content-type', 'application/json; charset=utf-8');
          setHeader('content-length', json.length);
          sendHeaders();
          socket.end(json);
        },
      };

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

const server = createServer(({ request, response }) => {
  console.log('Request:', request);
  console.log('Response:', response);

  response.setStatus(200, 'OK');

  if (request.url === '/') {
    response.setHeader('Content-type', 'text/html');
    const file = fs.readFileSync('./app/index.html');
    response.end(file);
    return;
  }
  response.setHeader('Content-Type', 'text/plain; charset=utf-8');
  const body = 'Hello, Chico!\n';
  response.setHeader('Content-Length', body.length);
  response.end(body);
});
server.listen(8080);
