# SocialApp

## GraphQL (`POST /graphql`)

Header for protected operations: `Authorization: Bearer <access_token>` (from `POST /auth/login`).

```graphql
query { profile { _id username followers { username } following { username } } }
query { feed(page: 1, limit: 10) { count docs { content owner { username } createdAt } } }
query { chatHistory(receiverId: "<userId>") { content createdBy createdAt } }
query { getPost(postId: "<postId>") { content } }   # admin only
mutation { sendMessage(input: { receiverId: "<userId>", content: "hello" }) { _id content } }
```

## Socket.io (same port)

Connect with `auth: { token: "<access_token>" }` (no `Bearer` prefix).

| client sends | payload | who receives |
| --- | --- | --- |
| `send_message` | `{ "sendTo": "<userId>", "content": "hi" }` | receiver gets `new_message` |
| `typing` | `{ "sendTo": "<userId>", "isTyping": true }` | receiver gets `user_typing` |
| `profile` | none | sender gets `BE TO FE` |

The server also emits `user_online`, `user_offline` and `custom_error`.
