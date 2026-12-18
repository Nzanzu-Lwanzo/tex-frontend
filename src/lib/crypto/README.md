# Chat encryption

Each chat uses one random 256-bit AES-GCM key. There are two representations
of that same secret, with different uses:

| Field | Stored value | Where it is used |
| --- | --- | --- |
| `IChat.key` | Base64-encoded AES key encrypted with the peer's RSA-OAEP public key | Sent to and retrieved from the server |
| `IChatStore.localAesKey` | Base64-encoded raw AES key | Kept in local IndexedDB and used for message encryption/decryption |

These values are not interchangeable. The sender creates the AES key and wraps
it for the peer, but cannot unwrap that ciphertext with their own private key:
it was encrypted for the peer's public key. The sender therefore needs the raw
AES key locally to encrypt messages. The recipient unwraps `IChat.key` with
their locally stored RSA private key, then saves the result as
`IChatStore.localAesKey` so it can decrypt messages and be reused.

Keeping both values under the same property name would make `key` mean
ciphertext in the server response but raw secret in the local record. Distinct
names preserve that distinction and avoid accidentally sending or overwriting
the wrong representation. The raw AES key and RSA private JWK are never sent
to the server.

Messages are encrypted with AES-GCM. Each encryption creates a fresh random
96-bit IV, and the message's `text` field carries a JSON object containing the
base64-encoded IV and ciphertext. The IV is per message, not per chat key; it
must accompany its ciphertext for decryption and must not be reused with the
same AES key.

The chat-key endpoint receives `{ "key": "<wrapped key>" }`. Messages remain
strings at the transport layer, so their IV and ciphertext travel together
without requiring a separate message API field.

## Local storage note

IndexedDB stores the raw AES key and RSA private JWK for use on that device.
They are not protected by an additional application-level encryption layer,
so device security and browser profile access remain important.
