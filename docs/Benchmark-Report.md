# Benchmark Report: Home Feed (explain executionStats)

- Database: nusantara_connect, collection `posts_bench` (300000 dokumen, 500 user, user mengikuti 25 akun)
- Query: `find({ userId: { $in: [25 id] } }).sort({ createdAt: -1 }).limit(10)`
- Index uji: `{ userId: 1, createdAt: -1 }`
- Tanggal: 2026-12-28T22:04:39.407Z

| Metrik | Sebelum Index | Sesudah Index |
|---|---|---|
| executionTimeMillis | 195 | 0 |
| totalDocsExamined | 300000 | 10 |
| totalKeysExamined | 0 | 34 |
| nReturned | 10 | 10 |
| winningPlan | SORT -> COLLSCAN | LIMIT -> FETCH -> SORT_MERGE -> [IXSCAN, IXSCAN, IXSCAN, IXSCAN, IXSCAN, IXSCAN, IXSCAN, IXSCAN, IXSCAN, IXSCAN, IXSCAN, IXSCAN, IXSCAN, IXSCAN, IXSCAN, IXSCAN, IXSCAN, IXSCAN, IXSCAN, IXSCAN, IXSCAN, IXSCAN, IXSCAN, IXSCAN, IXSCAN] |

## Winning Plan sebelum
```json
{
  "isCached": false,
  "stage": "SORT",
  "sortPattern": {
    "createdAt": -1
  },
  "memLimit": 104857600,
  "limitAmount": 10,
  "type": "simple",
  "inputStage": {
    "stage": "COLLSCAN",
    "filter": {
      "userId": {
        "$in": [
          "6b32dcf30bbde67327e434d7",
          "6b32dcf30bbde67327e434d8",
          "6b32dcf30bbde67327e434d9",
          "6b32dcf30bbde67327e434da",
          "6b32dcf30bbde67327e434db",
          "6b32dcf30bbde67327e434dc",
          "6b32dcf30bbde67327e434dd",
          "6b32dcf30bbde67327e434de",
          "6b32dcf30bbde67327e434df",
          "6b32dcf30bbde67327e434e0",
          "6b32dcf30bbde67327e434e1",
          "6b32dcf30bbde67327e434e2",
          "6b32dcf30bbde67327e434e3",
          "6b32dcf30bbde67327e434e4",
          "6b32dcf30bbde67327e434e5",
          "6b32dcf30bbde67327e434e6",
          "6b32dcf30bbde67327e434e7",
          "6b32dcf30bbde67327e434e8",
          "6b32dcf30bbde67327e434e9",
          "6b32dcf30bbde67327e434ea",
          "6b32dcf30bbde67327e434eb",
          "6b32dcf30bbde67327e434ec",
          "6b32dcf30bbde67327e434ed",
          "6b32dcf30bbde67327e434ee",
          "6b32dcf30bbde67327e434ef"
        ]
      }
    },
    "nss": "nusantara_connect.posts_bench",
    "direction": "forward"
  }
}
```

## Winning Plan sesudah
```json
{
  "isCached": false,
  "stage": "LIMIT",
  "limitAmount": 10,
  "inputStage": {
    "stage": "FETCH",
    "nss": "nusantara_connect.posts_bench",
    "inputStage": {
      "stage": "SORT_MERGE",
      "sortPattern": {
        "createdAt": -1
      },
      "inputStages": [
        {
          "stage": "IXSCAN",
          "nss": "nusantara_connect.posts_bench",
          "keyPattern": {
            "userId": 1,
            "createdAt": -1
          },
          "indexName": "userId_1_createdAt_-1",
          "isMultiKey": false,
          "multiKeyPaths": {
            "userId": [],
            "createdAt": []
          },
          "isUnique": false,
          "isSparse": false,
          "isPartial": false,
          "indexVersion": 2,
          "direction": "forward",
          "indexBounds": {
            "userId": [
              "[ObjectId('6b32dcf30bbde67327e434d7'), ObjectId('6b32dcf30bbde67327e434d7')]"
            ],
            "createdAt": [
              "[MaxKey, MinKey]"
            ]
          }
        },
        {
          "stage": "IXSCAN",
          "nss": "nusantara_connect.posts_bench",
          "keyPattern": {
            "userId": 1,
            "createdAt": -1
          },
          "indexName": "userId_1_createdAt_-1",
          "isMultiKey": false,
          "multiKeyPaths": {
            "userId": [],
            "createdAt": []
          },
          "isUnique": false,
          "isSparse": false,
          "isPartial": false,
          "indexVersion": 2,
          "direction": "forward",
          "indexBounds": {
            "userId": [
              "[ObjectId('6b32dcf30bbde67327e434d8'), ObjectId('6b32dcf30bbde67327e434d8')]"
            ],
            "createdAt": [
              "[MaxKey, MinKey]"
            ]
          }
        },
        {
          "stage": "IXSCAN",
          "nss": "nusantara_connect.posts_bench",
          "keyPattern": {
            "userId": 1,
            "createdAt": -1
          },
          "indexName": "userId_1_createdAt_-1",
          "isMultiKey": false,
          "multiKeyPaths": {
            "userId": [],
            "createdAt": []
          },
          "isUnique": false,
          "isSparse": false,
          "isPartial": false,
          "indexVersion": 2,
          "direction": "forward",
          "indexBounds": {
            "userId": [
              "[ObjectId('6b32dcf30bbde67327e434d9'), ObjectId('6b32dcf30bbde67327e434d9')]"
            ],
            "createdAt": [
              "[MaxKey, MinKey]"
            ]
          }
        },
        {
          "stage": "IXSCAN",
          "nss": "nusantara_connect.posts_bench",
          "keyPattern": {
            "userId": 1,
            "createdAt": -1
          },
          "indexName": "userId_1_createdAt_-1",
          "isMultiKey": false,
          "multiKeyPaths": {
            "userId": [],
            "createdAt": []
          },
          "isUnique": false,
          "isSparse": false,
          "isPartial": false,
          "indexVersion": 2,
          "direction": "forward",
          "indexBounds": {
            "userId": [
              "[ObjectId('6b32dcf30bbde67327e434da'), ObjectId('6b32dcf30bbde67327e434da')]"
            ],
            "createdAt": [
              "[MaxKey, MinKey]"
            ]
          }
        },
        {
          "stage": "IXSCAN",
          "nss": "nusantara_connect.posts_bench",
          "keyPattern": {
            "userId": 1,
            "createdAt": -1
          },
          "indexName": "userId_1_createdAt_-1",
          "isMultiKey": false,
          "multiKeyPaths": {
            "userId": [],
            "createdAt": []
          },
          "isUnique": false,
          "isSparse": false,
          "isPartial": false,
          "indexVersion": 2,
          "direction": "forward",
          "indexBounds": {
            "userId": [
              "[ObjectId('6b32dcf30bbde67327e434db'), ObjectId('6b32dcf30bbde67327e434db')]"
            ],
            "createdAt": [
              "[MaxKey, MinKey]"
            ]
          }
        },
        {
          "stage": "IXSCAN",
          "nss": "nusantara_connect.posts_bench",
          "keyPattern": {
            "userId": 1,
            "createdAt": -1
          },
          "indexName": "userId_1_createdAt_-1",
          "isMultiKey": false,
          "multiKeyPaths": {
            "userId": [],
            "createdAt": []
          },
          "isUnique": false,
          "isSparse": false,
          "isPartial": false,
          "indexVersion": 2,
          "direction": "forward",
          "indexBounds": {
            "userId": [
              "[ObjectId('6b32dcf30bbde67327e434dc'), ObjectId('6b32dcf30bbde67327e434dc')]"
            ],
            "createdAt": [
              "[MaxKey, MinKey]"
            ]
          }
        },
        {
          "stage": "IXSCAN",
          "nss": "nusantara_connect.posts_bench",
          "keyPattern": {
            "userId": 1,
            "createdAt": -1
          },
          "indexName": "userId_1_createdAt_-1",
          "isMultiKey": false,
          "multiKeyPaths": {
            "userId": [],
            "createdAt": []
          },
          "isUnique": false,
          "isSparse": false,
          "isPartial": false,
          "indexVersion": 2,
          "direction": "forward",
          "indexBounds": {
            "userId": [
              "[ObjectId('6b32dcf30bbde67327e434dd'), ObjectId('6b32dcf30bbde67327e434dd')]"
            ],
            "createdAt": [
              "[MaxKey, MinKey]"
            ]
          }
        },
        {
          "stage": "IXSCAN",
          "nss": "nusantara_connect.posts_bench",
          "keyPattern": {
            "userId": 1,
            "createdAt": -1
          },
          "indexName": "userId_1_createdAt_-1",
          "isMultiKey": false,
          "multiKeyPaths": {
            "userId": [],
            "createdAt": []
          },
          "isUnique": false,
          "isSparse": false,
          "isPartial": false,
          "indexVersion": 2,
          "direction": "forward",
          "indexBounds": {
            "userId": [
              "[ObjectId('6b32dcf30bbde67327e434de'), ObjectId('6b32dcf30bbde67327e434de')]"
            ],
            "createdAt": [
              "[MaxKey, MinKey]"
            ]
          }
        },
        {
          "stage": "IXSCAN",
          "nss": "nusantara_connect.posts_bench",
          "keyPattern": {
            "userId": 1,
            "createdAt": -1
          },
          "indexName": "userId_1_createdAt_-1",
          "isMultiKey": false,
          "multiKeyPaths": {
            "userId": [],
            "createdAt": []
          },
          "isUnique": false,
          "isSparse": false,
          "isPartial": false,
          "indexVersion": 2,
          "direction": "forward",
          "indexBounds": {
            "userId": [
              "[ObjectId('6b32dcf30bbde67327e434df'), ObjectId('6b32dcf30bbde67327e434df')]"
            ],
            "createdAt": [
              "[MaxKey, MinKey]"
            ]
          }
        },
        {
          "stage": "IXSCAN",
          "nss": "nusantara_connect.posts_bench",
          "keyPattern": {
            "userId": 1,
            "createdAt": -1
          },
          "indexName": "userId_1_createdAt_-1",
          "isMultiKey": false,
          "multiKeyPaths": {
            "userId": [],
            "createdAt": []
          },
          "isUnique": false,
          "isSparse": false,
          "isPartial": false,
          "indexVersion": 2,
          "direction": "forward",
          "indexBounds": {
            "userId": [
              "[ObjectId('6b32dcf30bbde67327e434e0'), ObjectId('6b32dcf30bbde67327e434e0')]"
            ],
            "createdAt": [
              "[MaxKey, MinKey]"
            ]
          }
        },
        {
          "stage": "IXSCAN",
          "nss": "nusantara_connect.posts_bench",
          "keyPattern": {
            "userId": 1,
            "createdAt": -1
          },
          "indexName": "userId_1_createdAt_-1",
          "isMultiKey": false,
          "multiKeyPaths": {
            "userId": [],
            "createdAt": []
          },
          "isUnique": false,
          "isSparse": false,
          "isPartial": false,
          "indexVersion": 2,
          "direction": "forward",
          "indexBounds": {
            "userId": [
              "[ObjectId('6b32dcf30bbde67327e434e1'), ObjectId('6b32dcf30bbde67327e434e1')]"
            ],
            "createdAt": [
              "[MaxKey, MinKey]"
            ]
          }
        },
        {
          "stage": "IXSCAN",
          "nss": "nusantara_connect.posts_bench",
          "keyPattern": {
            "userId": 1,
            "createdAt": -1
          },
          "indexName": "userId_1_createdAt_-1",
          "isMultiKey": false,
          "multiKeyPaths": {
            "userId": [],
            "createdAt": []
          },
          "isUnique": false,
          "isSparse": false,
          "isPartial": false,
          "indexVersion": 2,
          "direction": "forward",
          "indexBounds": {
            "userId": [
              "[ObjectId('6b32dcf30bbde67327e434e2'), ObjectId('6b32dcf30bbde67327e434e2')]"
            ],
            "createdAt": [
              "[MaxKey, MinKey]"
            ]
          }
        },
        {
          "stage": "IXSCAN",
          "nss": "nusantara_connect.posts_bench",
          "keyPattern": {
            "userId": 1,
            "createdAt": -1
          },
          "indexName": "userId_1_createdAt_-1",
          "isMultiKey": false,
          "multiKeyPaths": {
            "userId": [],
            "createdAt": []
          },
          "isUnique": false,
          "isSparse": false,
          "isPartial": false,
          "indexVersion": 2,
          "direction": "forward",
          "indexBounds": {
            "userId": [
              "[ObjectId('6b32dcf30bbde67327e434e3'), ObjectId('6b32dcf30bbde67327e434e3')]"
            ],
            "createdAt": [
              "[MaxKey, MinKey]"
            ]
          }
        },
        {
          "stage": "IXSCAN",
          "nss": "nusantara_connect.posts_bench",
          "keyPattern": {
            "userId": 1,
            "createdAt": -1
          },
          "indexName": "userId_1_createdAt_-1",
          "isMultiKey": false,
          "multiKeyPaths": {
            "userId": [],
            "createdAt": []
          },
          "isUnique": false,
          "isSparse": false,
          "isPartial": false,
          "indexVersion": 2,
          "direction": "forward",
          "indexBounds": {
            "userId": [
              "[ObjectId('6b32dcf30bbde67327e434e4'), ObjectId('6b32dcf30bbde67327e434e4')]"
            ],
            "createdAt": [
              "[MaxKey, MinKey]"
            ]
          }
        },
        {
          "stage": "IXSCAN",
          "nss": "nusantara_connect.posts_bench",
          "keyPattern": {
            "userId": 1,
            "createdAt": -1
          },
          "indexName": "userId_1_createdAt_-1",
          "isMultiKey": false,
          "multiKeyPaths": {
            "userId": [],
            "createdAt": []
          },
          "isUnique": false,
          "isSparse": false,
          "isPartial": false,
          "indexVersion": 2,
          "direction": "forward",
          "indexBounds": {
            "userId": [
              "[ObjectId('6b32dcf30bbde67327e434e5'), ObjectId('6b32dcf30bbde67327e434e5')]"
            ],
            "createdAt": [
              "[MaxKey, MinKey]"
            ]
          }
        },
        {
          "stage": "IXSCAN",
          "nss": "nusantara_connect.posts_bench",
          "keyPattern": {
            "userId": 1,
            "createdAt": -1
          },
          "indexName": "userId_1_createdAt_-1",
          "isMultiKey": false,
          "multiKeyPaths": {
            "userId": [],
            "createdAt": []
          },
          "isUnique": false,
          "isSparse": false,
          "isPartial": false,
          "indexVersion": 2,
          "direction": "forward",
          "indexBounds": {
            "userId": [
              "[ObjectId('6b32dcf30bbde67327e434e6'), ObjectId('6b32dcf30bbde67327e434e6')]"
            ],
            "createdAt": [
              "[MaxKey, MinKey]"
            ]
          }
        },
        {
          "stage": "IXSCAN",
          "nss": "nusantara_connect.posts_bench",
          "keyPattern": {
            "userId": 1,
            "createdAt": -1
          },
          "indexName": "userId_1_createdAt_-1",
          "isMultiKey": false,
          "multiKeyPaths": {
            "userId": [],
            "createdAt": []
          },
          "isUnique": false,
          "isSparse": false,
          "isPartial": false,
          "indexVersion": 2,
          "direction": "forward",
          "indexBounds": {
            "userId": [
              "[ObjectId('6b32dcf30bbde67327e434e7'), ObjectId('6b32dcf30bbde67327e434e7')]"
            ],
            "createdAt": [
              "[MaxKey, MinKey]"
            ]
          }
        },
        {
          "stage": "IXSCAN",
          "nss": "nusantara_connect.posts_bench",
          "keyPattern": {
            "userId": 1,
            "createdAt": -1
          },
          "indexName": "userId_1_createdAt_-1",
          "isMultiKey": false,
          "multiKeyPaths": {
            "userId": [],
            "createdAt": []
          },
          "isUnique": false,
          "isSparse": false,
          "isPartial": false,
          "indexVersion": 2,
          "direction": "forward",
          "indexBounds": {
            "userId": [
              "[ObjectId('6b32dcf30bbde67327e434e8'), ObjectId('6b32dcf30bbde67327e434e8')]"
            ],
            "createdAt": [
              "[MaxKey, MinKey]"
            ]
          }
        },
        {
          "stage": "IXSCAN",
          "nss": "nusantara_connect.posts_bench",
          "keyPattern": {
            "userId": 1,
            "createdAt": -1
          },
          "indexName": "userId_1_createdAt_-1",
          "isMultiKey": false,
          "multiKeyPaths": {
            "userId": [],
            "createdAt": []
          },
          "isUnique": false,
          "isSparse": false,
          "isPartial": false,
          "indexVersion": 2,
          "direction": "forward",
          "indexBounds": {
            "userId": [
              "[ObjectId('6b32dcf30bbde67327e434e9'), ObjectId('6b32dcf30bbde67327e434e9')]"
            ],
            "createdAt": [
              "[MaxKey, MinKey]"
            ]
          }
        },
        {
          "stage": "IXSCAN",
          "nss": "nusantara_connect.posts_bench",
          "keyPattern": {
            "userId": 1,
            "createdAt": -1
          },
          "indexName": "userId_1_createdAt_-1",
          "isMultiKey": false,
          "multiKeyPaths": {
            "userId": [],
            "createdAt": []
          },
          "isUnique": false,
          "isSparse": false,
          "isPartial": false,
          "indexVersion": 2,
          "direction": "forward",
          "indexBounds": {
            "userId": [
              "[ObjectId('6b32dcf30bbde67327e434ea'), ObjectId('6b32dcf30bbde67327e434ea')]"
            ],
            "createdAt": [
              "[MaxKey, MinKey]"
            ]
          }
        },
        {
          "stage": "IXSCAN",
          "nss": "nusantara_connect.posts_bench",
          "keyPattern": {
            "userId": 1,
            "createdAt": -1
          },
          "indexName": "userId_1_createdAt_-1",
          "isMultiKey": false,
          "multiKeyPaths": {
            "userId": [],
            "createdAt": []
          },
          "isUnique": false,
          "isSparse": false,
          "isPartial": false,
          "indexVersion": 2,
          "direction": "forward",
          "indexBounds": {
            "userId": [
              "[ObjectId('6b32dcf30bbde67327e434eb'), ObjectId('6b32dcf30bbde67327e434eb')]"
            ],
            "createdAt": [
              "[MaxKey, MinKey]"
            ]
          }
        },
        {
          "stage": "IXSCAN",
          "nss": "nusantara_connect.posts_bench",
          "keyPattern": {
            "userId": 1,
            "createdAt": -1
          },
          "indexName": "userId_1_createdAt_-1",
          "isMultiKey": false,
          "multiKeyPaths": {
            "userId": [],
            "createdAt": []
          },
          "isUnique": false,
          "isSparse": false,
          "isPartial": false,
          "indexVersion": 2,
          "direction": "forward",
          "indexBounds": {
            "userId": [
              "[ObjectId('6b32dcf30bbde67327e434ec'), ObjectId('6b32dcf30bbde67327e434ec')]"
            ],
            "createdAt": [
              "[MaxKey, MinKey]"
            ]
          }
        },
        {
          "stage": "IXSCAN",
          "nss": "nusantara_connect.posts_bench",
          "keyPattern": {
            "userId": 1,
            "createdAt": -1
          },
          "indexName": "userId_1_createdAt_-1",
          "isMultiKey": false,
          "multiKeyPaths": {
            "userId": [],
            "createdAt": []
          },
          "isUnique": false,
          "isSparse": false,
          "isPartial": false,
          "indexVersion": 2,
          "direction": "forward",
          "indexBounds": {
            "userId": [
              "[ObjectId('6b32dcf30bbde67327e434ed'), ObjectId('6b32dcf30bbde67327e434ed')]"
            ],
            "createdAt": [
              "[MaxKey, MinKey]"
            ]
          }
        },
        {
          "stage": "IXSCAN",
          "nss": "nusantara_connect.posts_bench",
          "keyPattern": {
            "userId": 1,
            "createdAt": -1
          },
          "indexName": "userId_1_createdAt_-1",
          "isMultiKey": false,
          "multiKeyPaths": {
            "userId": [],
            "createdAt": []
          },
          "isUnique": false,
          "isSparse": false,
          "isPartial": false,
          "indexVersion": 2,
          "direction": "forward",
          "indexBounds": {
            "userId": [
              "[ObjectId('6b32dcf30bbde67327e434ee'), ObjectId('6b32dcf30bbde67327e434ee')]"
            ],
            "createdAt": [
              "[MaxKey, MinKey]"
            ]
          }
        },
        {
          "stage": "IXSCAN",
          "nss": "nusantara_connect.posts_bench",
          "keyPattern": {
            "userId": 1,
            "createdAt": -1
          },
          "indexName": "userId_1_createdAt_-1",
          "isMultiKey": false,
          "multiKeyPaths": {
            "userId": [],
            "createdAt": []
          },
          "isUnique": false,
          "isSparse": false,
          "isPartial": false,
          "indexVersion": 2,
          "direction": "forward",
          "indexBounds": {
            "userId": [
              "[ObjectId('6b32dcf30bbde67327e434ef'), ObjectId('6b32dcf30bbde67327e434ef')]"
            ],
            "createdAt": [
              "[MaxKey, MinKey]"
            ]
          }
        }
      ]
    }
  }
}
```
