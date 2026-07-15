---
type: community
title: "upload-avatar.ts"
cohesion: 0.24
members: 15
timestamp: "2026-07-15T00:29:13.111879+00:00"
---

# upload-avatar.ts

**Cohesion:** 0.24 - loosely connected
**Members:** 15 nodes

## Members
- [[AVATAR_EXTENSIONS]] - code - lib/avatarStorage.ts
- [[AVATAR_MIME_EXTENSIONS]] - code - lib/avatarStorage.ts
- [[avatarStorage.ts]] - code - lib/avatarStorage.ts
- [[config_1]] - code - pages/api/account/upload-avatar.ts
- [[getAvatarPath()]] - code - lib/avatarStorage.ts
- [[getAvatarsDir()]] - code - lib/avatarStorage.ts
- [[handler()]] - code - pages/api/account/remove-avatar.ts
- [[handler()_2]] - code - pages/api/account/upload-avatar.ts
- [[makeReq()_2]] - code - __tests__/profile-photo.test.js
- [[makeRes()_2]] - code - __tests__/profile-photo.test.js
- [[mockPrisma_12]] - code - __tests__/profile-photo.test.js
- [[profile-photo.test.js]] - code - __tests__/profile-photo.test.js
- [[remove-avatar.ts]] - code - pages/api/account/remove-avatar.ts
- [[upload-avatar.ts]] - code - pages/api/account/upload-avatar.ts
- [[{ getToken }_9]] - code - __tests__/profile-photo.test.js

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/upload-avatarts
SORT file.name ASC
```

## Connections to other communities
- 2 edges to [[_COMMUNITY_prisma.ts]]

## Top bridge nodes
- [[upload-avatar.ts]] - degree 9, connects to 1 community
- [[remove-avatar.ts]] - degree 6, connects to 1 community