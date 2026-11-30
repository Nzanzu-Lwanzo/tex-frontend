# Socket events

`src/lib/hooks/useSocket.ts` creates the Socket.IO client for the
current device. It registers `connect`, `disconnect`, `useronline`, and
`useroffline` handlers before calling `connect()`, so server events cannot race
the React render that publishes the socket through context. The same effect
removes those handlers and disconnects the client when the device changes or
the app unmounts.

The connected-users query is enabled by the socket's connection state rather
than by reading `socket.connected` during render, since Socket.IO connection
changes do not trigger React renders on their own.
