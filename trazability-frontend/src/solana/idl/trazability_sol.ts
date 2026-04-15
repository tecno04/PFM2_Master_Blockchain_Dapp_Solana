/**
 * Program IDL in camelCase format in order to be used in JS/TS.
 *
 * Note that this is only a type helper and is not the actual IDL. The original
 * IDL can be found at `target/idl/trazability_sol.json`.
 */
export type TrazabilitySol = {
  "address": "6dVYDdA9ouzTsHTbXW8cbYGF9MRq684SZtUpne9hR2sU",
  "metadata": {
    "name": "trazabilitySol",
    "version": "0.1.0",
    "spec": "0.1.0",
    "description": "Created with Anchor"
  },
  "instructions": [
    {
      "name": "approveRole",
      "discriminator": [
        224,
        230,
        48,
        224,
        93,
        237,
        152,
        75
      ],
      "accounts": [
        {
          "name": "authority",
          "signer": true
        },
        {
          "name": "config",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "actor",
          "writable": true
        }
      ],
      "args": []
    },
    {
      "name": "cancelShipment",
      "discriminator": [
        218,
        193,
        79,
        176,
        231,
        134,
        184,
        74
      ],
      "accounts": [
        {
          "name": "actorSigner",
          "writable": true,
          "signer": true
        },
        {
          "name": "actor",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  97,
                  99,
                  116,
                  111,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "actorSigner"
              }
            ]
          }
        },
        {
          "name": "shipment",
          "writable": true
        },
        {
          "name": "config",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "traceRecord",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  116,
                  114,
                  97,
                  99,
                  101
                ]
              },
              {
                "kind": "account",
                "path": "shipment.id",
                "account": "shipment"
              },
              {
                "kind": "account",
                "path": "config.trace_count",
                "account": "programConfig"
              }
            ]
          }
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": []
    },
    {
      "name": "confirmDelivery",
      "discriminator": [
        11,
        109,
        227,
        53,
        179,
        190,
        88,
        155
      ],
      "accounts": [
        {
          "name": "carrierSigner",
          "writable": true,
          "signer": true
        },
        {
          "name": "actor",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  97,
                  99,
                  116,
                  111,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "carrierSigner"
              }
            ]
          }
        },
        {
          "name": "shipment",
          "writable": true
        },
        {
          "name": "product",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  112,
                  114,
                  111,
                  100,
                  117,
                  99,
                  116
                ]
              },
              {
                "kind": "account",
                "path": "shipment.product_id",
                "account": "shipment"
              }
            ]
          }
        },
        {
          "name": "config",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "traceRecord",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  116,
                  114,
                  97,
                  99,
                  101
                ]
              },
              {
                "kind": "account",
                "path": "shipment.id",
                "account": "shipment"
              },
              {
                "kind": "account",
                "path": "config.trace_count",
                "account": "programConfig"
              }
            ]
          }
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": []
    },
    {
      "name": "createShipment",
      "discriminator": [
        67,
        64,
        17,
        114,
        30,
        143,
        249,
        247
      ],
      "accounts": [
        {
          "name": "senderSigner",
          "writable": true,
          "signer": true
        },
        {
          "name": "senderActor",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  97,
                  99,
                  116,
                  111,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "senderSigner"
              }
            ]
          }
        },
        {
          "name": "hubActor",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  97,
                  99,
                  116,
                  111,
                  114
                ]
              },
              {
                "kind": "arg",
                "path": "hub"
              }
            ]
          }
        },
        {
          "name": "carrierActor",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  97,
                  99,
                  116,
                  111,
                  114
                ]
              },
              {
                "kind": "arg",
                "path": "carrier"
              }
            ]
          }
        },
        {
          "name": "config",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "product"
        },
        {
          "name": "shipment",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  115,
                  104,
                  105,
                  112,
                  109,
                  101,
                  110,
                  116
                ]
              },
              {
                "kind": "arg",
                "path": "shipmentId"
              }
            ]
          }
        },
        {
          "name": "traceRecord",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  116,
                  114,
                  97,
                  99,
                  101
                ]
              },
              {
                "kind": "arg",
                "path": "shipmentId"
              },
              {
                "kind": "account",
                "path": "config.trace_count",
                "account": "programConfig"
              }
            ]
          }
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "shipmentId",
          "type": "u64"
        },
        {
          "name": "recipient",
          "type": "pubkey"
        },
        {
          "name": "carrier",
          "type": "pubkey"
        },
        {
          "name": "hub",
          "type": "pubkey"
        },
        {
          "name": "origin",
          "type": "string"
        },
        {
          "name": "destination",
          "type": "string"
        },
        {
          "name": "requiresColdChain",
          "type": "bool"
        }
      ]
    },
    {
      "name": "initialize",
      "discriminator": [
        175,
        175,
        109,
        31,
        13,
        152,
        155,
        237
      ],
      "accounts": [
        {
          "name": "authority",
          "writable": true,
          "signer": true
        },
        {
          "name": "config",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "programData"
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": []
    },
    {
      "name": "reRequestRole",
      "discriminator": [
        101,
        103,
        202,
        73,
        126,
        248,
        207,
        98
      ],
      "accounts": [
        {
          "name": "user",
          "writable": true,
          "signer": true
        },
        {
          "name": "actor",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  97,
                  99,
                  116,
                  111,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "user"
              }
            ]
          }
        }
      ],
      "args": [
        {
          "name": "firstName",
          "type": "string"
        },
        {
          "name": "lastName",
          "type": "string"
        },
        {
          "name": "cuit",
          "type": "string"
        },
        {
          "name": "address",
          "type": "string"
        },
        {
          "name": "phone",
          "type": "string"
        },
        {
          "name": "role",
          "type": {
            "defined": {
              "name": "actorRole"
            }
          }
        }
      ]
    },
    {
      "name": "recordCheckpoint",
      "discriminator": [
        247,
        156,
        153,
        92,
        52,
        154,
        167,
        219
      ],
      "accounts": [
        {
          "name": "actorSigner",
          "writable": true,
          "signer": true
        },
        {
          "name": "actor",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  97,
                  99,
                  116,
                  111,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "actorSigner"
              }
            ]
          }
        },
        {
          "name": "shipment",
          "writable": true
        },
        {
          "name": "config",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "checkpoint",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  104,
                  101,
                  99,
                  107,
                  112,
                  111,
                  105,
                  110,
                  116
                ]
              },
              {
                "kind": "account",
                "path": "shipment.id",
                "account": "shipment"
              },
              {
                "kind": "arg",
                "path": "checkpointId"
              }
            ]
          }
        },
        {
          "name": "product",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  112,
                  114,
                  111,
                  100,
                  117,
                  99,
                  116
                ]
              },
              {
                "kind": "account",
                "path": "shipment.product_id",
                "account": "shipment"
              }
            ]
          }
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "checkpointId",
          "type": "u64"
        },
        {
          "name": "location",
          "type": "string"
        },
        {
          "name": "checkpointType",
          "type": {
            "defined": {
              "name": "checkpointType"
            }
          }
        },
        {
          "name": "metadata",
          "type": "string"
        },
        {
          "name": "temperature",
          "type": "i16"
        },
        {
          "name": "humidity",
          "type": "u8"
        }
      ]
    },
    {
      "name": "recordGeoLocation",
      "discriminator": [
        69,
        138,
        253,
        82,
        187,
        113,
        184,
        12
      ],
      "accounts": [
        {
          "name": "actorSigner",
          "writable": true,
          "signer": true
        },
        {
          "name": "actor",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  97,
                  99,
                  116,
                  111,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "actorSigner"
              }
            ]
          }
        },
        {
          "name": "shipment"
        },
        {
          "name": "config",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "geoLocation",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  103,
                  101,
                  111
                ]
              },
              {
                "kind": "account",
                "path": "shipment.id",
                "account": "shipment"
              },
              {
                "kind": "account",
                "path": "config.geo_count",
                "account": "programConfig"
              }
            ]
          }
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "latitude",
          "type": "i64"
        },
        {
          "name": "longitude",
          "type": "i64"
        }
      ]
    },
    {
      "name": "registerProduct",
      "discriminator": [
        224,
        97,
        195,
        220,
        124,
        218,
        78,
        43
      ],
      "accounts": [
        {
          "name": "authority",
          "writable": true,
          "signer": true
        },
        {
          "name": "config",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "product",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  112,
                  114,
                  111,
                  100,
                  117,
                  99,
                  116
                ]
              },
              {
                "kind": "arg",
                "path": "productId"
              }
            ]
          }
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "productId",
          "type": "u64"
        },
        {
          "name": "name",
          "type": "string"
        },
        {
          "name": "price",
          "type": "u64"
        },
        {
          "name": "description",
          "type": "string"
        },
        {
          "name": "quantity",
          "type": "u32"
        },
        {
          "name": "sku",
          "type": "u16"
        },
        {
          "name": "purchaseDate",
          "type": "i64"
        },
        {
          "name": "isIot",
          "type": "bool"
        },
        {
          "name": "wallet",
          "type": "pubkey"
        }
      ]
    },
    {
      "name": "rejectRole",
      "discriminator": [
        31,
        246,
        243,
        158,
        83,
        3,
        238,
        59
      ],
      "accounts": [
        {
          "name": "authority",
          "signer": true
        },
        {
          "name": "config",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "actor",
          "writable": true
        }
      ],
      "args": []
    },
    {
      "name": "reportIncident",
      "discriminator": [
        126,
        5,
        154,
        89,
        39,
        235,
        130,
        56
      ],
      "accounts": [
        {
          "name": "actorSigner",
          "writable": true,
          "signer": true
        },
        {
          "name": "actor",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  97,
                  99,
                  116,
                  111,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "actorSigner"
              }
            ]
          }
        },
        {
          "name": "shipment",
          "writable": true
        },
        {
          "name": "config",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "incident",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  105,
                  110,
                  99,
                  105,
                  100,
                  101,
                  110,
                  116
                ]
              },
              {
                "kind": "account",
                "path": "shipment.id",
                "account": "shipment"
              },
              {
                "kind": "arg",
                "path": "incidentId"
              }
            ]
          }
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "incidentId",
          "type": "u64"
        },
        {
          "name": "incidentType",
          "type": {
            "defined": {
              "name": "incidentType"
            }
          }
        },
        {
          "name": "description",
          "type": "string"
        }
      ]
    },
    {
      "name": "requestRole",
      "discriminator": [
        93,
        225,
        205,
        233,
        42,
        66,
        123,
        138
      ],
      "accounts": [
        {
          "name": "user",
          "writable": true,
          "signer": true
        },
        {
          "name": "actor",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  97,
                  99,
                  116,
                  111,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "user"
              }
            ]
          }
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "firstName",
          "type": "string"
        },
        {
          "name": "lastName",
          "type": "string"
        },
        {
          "name": "cuit",
          "type": "string"
        },
        {
          "name": "address",
          "type": "string"
        },
        {
          "name": "phone",
          "type": "string"
        },
        {
          "name": "role",
          "type": {
            "defined": {
              "name": "actorRole"
            }
          }
        }
      ]
    },
    {
      "name": "resolveIncident",
      "discriminator": [
        135,
        2,
        35,
        55,
        210,
        7,
        235,
        170
      ],
      "accounts": [
        {
          "name": "actorSigner",
          "signer": true
        },
        {
          "name": "actor",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  97,
                  99,
                  116,
                  111,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "actorSigner"
              }
            ]
          }
        },
        {
          "name": "incident",
          "writable": true
        }
      ],
      "args": []
    },
    {
      "name": "updateShipmentStatus",
      "discriminator": [
        1,
        153,
        158,
        123,
        14,
        134,
        60,
        44
      ],
      "accounts": [
        {
          "name": "actorSigner",
          "writable": true,
          "signer": true
        },
        {
          "name": "actor",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  97,
                  99,
                  116,
                  111,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "actorSigner"
              }
            ]
          }
        },
        {
          "name": "shipment",
          "writable": true
        },
        {
          "name": "config",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "product",
          "docs": [
            "Only required when new_status == Delivered, otherwise can be the same account as shipment"
          ],
          "writable": true,
          "optional": true
        },
        {
          "name": "traceRecord",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  116,
                  114,
                  97,
                  99,
                  101
                ]
              },
              {
                "kind": "account",
                "path": "shipment.id",
                "account": "shipment"
              },
              {
                "kind": "account",
                "path": "config.trace_count",
                "account": "programConfig"
              }
            ]
          }
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "newStatus",
          "type": {
            "defined": {
              "name": "shipmentStatus"
            }
          }
        },
        {
          "name": "action",
          "type": "string"
        },
        {
          "name": "details",
          "type": "string"
        }
      ]
    }
  ],
  "accounts": [
    {
      "name": "actor",
      "discriminator": [
        46,
        77,
        47,
        204,
        204,
        54,
        34,
        88
      ]
    },
    {
      "name": "checkpoint",
      "discriminator": [
        199,
        62,
        186,
        186,
        98,
        119,
        211,
        139
      ]
    },
    {
      "name": "geoLocation",
      "discriminator": [
        182,
        191,
        16,
        136,
        216,
        110,
        34,
        181
      ]
    },
    {
      "name": "incident",
      "discriminator": [
        144,
        81,
        144,
        130,
        200,
        193,
        26,
        111
      ]
    },
    {
      "name": "product",
      "discriminator": [
        102,
        76,
        55,
        251,
        38,
        73,
        224,
        229
      ]
    },
    {
      "name": "programConfig",
      "discriminator": [
        196,
        210,
        90,
        231,
        144,
        149,
        140,
        63
      ]
    },
    {
      "name": "shipment",
      "discriminator": [
        3,
        65,
        195,
        72,
        154,
        63,
        211,
        213
      ]
    },
    {
      "name": "traceRecord",
      "discriminator": [
        247,
        251,
        78,
        236,
        26,
        212,
        168,
        234
      ]
    }
  ],
  "events": [
    {
      "name": "checkpointRecorded",
      "discriminator": [
        157,
        192,
        91,
        196,
        149,
        33,
        47,
        247
      ]
    },
    {
      "name": "deliveryConfirmed",
      "discriminator": [
        225,
        181,
        249,
        139,
        185,
        125,
        219,
        154
      ]
    },
    {
      "name": "geoLocationRecorded",
      "discriminator": [
        71,
        231,
        79,
        135,
        164,
        14,
        6,
        9
      ]
    },
    {
      "name": "incidentReported",
      "discriminator": [
        105,
        191,
        58,
        193,
        50,
        86,
        61,
        103
      ]
    },
    {
      "name": "incidentResolved",
      "discriminator": [
        177,
        41,
        241,
        30,
        24,
        232,
        230,
        37
      ]
    },
    {
      "name": "productDelivered",
      "discriminator": [
        186,
        173,
        91,
        163,
        189,
        234,
        114,
        131
      ]
    },
    {
      "name": "productRegistered",
      "discriminator": [
        116,
        97,
        68,
        213,
        201,
        211,
        170,
        221
      ]
    },
    {
      "name": "roleApproved",
      "discriminator": [
        235,
        185,
        133,
        33,
        189,
        180,
        102,
        12
      ]
    },
    {
      "name": "roleRejected",
      "discriminator": [
        81,
        41,
        96,
        88,
        39,
        133,
        70,
        164
      ]
    },
    {
      "name": "roleRequested",
      "discriminator": [
        72,
        80,
        57,
        141,
        207,
        189,
        195,
        134
      ]
    },
    {
      "name": "shipmentCreated",
      "discriminator": [
        208,
        238,
        202,
        187,
        110,
        165,
        208,
        89
      ]
    },
    {
      "name": "shipmentStatusChanged",
      "discriminator": [
        158,
        0,
        247,
        163,
        91,
        78,
        5,
        91
      ]
    },
    {
      "name": "tempViolationDetected",
      "discriminator": [
        114,
        206,
        209,
        227,
        229,
        99,
        143,
        44
      ]
    }
  ],
  "errors": [
    {
      "code": 6000,
      "name": "notUpgradeAuthority",
      "msg": "Signer is not the program upgrade authority"
    },
    {
      "code": 6001,
      "name": "roleNotApproved",
      "msg": "Actor role has not been approved"
    },
    {
      "code": 6002,
      "name": "unauthorizedRole",
      "msg": "Actor does not have the required role for this action"
    },
    {
      "code": 6003,
      "name": "invalidStatusTransition",
      "msg": "Invalid shipment status transition"
    },
    {
      "code": 6004,
      "name": "shipmentFinalized",
      "msg": "Shipment is in a final state and cannot be modified"
    },
    {
      "code": 6005,
      "name": "adminOnly",
      "msg": "Only the admin can perform this action"
    },
    {
      "code": 6006,
      "name": "unauthorizedResolver",
      "msg": "Only the Hub role can resolve incidents"
    },
    {
      "code": 6007,
      "name": "stringTooLong",
      "msg": "String exceeds maximum allowed length"
    },
    {
      "code": 6008,
      "name": "invalidTemperature",
      "msg": "Invalid temperature value"
    },
    {
      "code": 6009,
      "name": "invalidHumidity",
      "msg": "Invalid humidity value (must be 0-100)"
    },
    {
      "code": 6010,
      "name": "inspectorReadOnly",
      "msg": "Inspector role is read-only and cannot perform this action"
    },
    {
      "code": 6011,
      "name": "cannotReRequest",
      "msg": "Actor status must be Rejected to re-request a role"
    },
    {
      "code": 6012,
      "name": "deliveryAttemptFinal",
      "msg": "Cannot change status from DeliveryAttempt except to Delivered"
    },
    {
      "code": 6013,
      "name": "counterOverflow",
      "msg": "Counter overflow: increment would exceed maximum value"
    },
    {
      "code": 6014,
      "name": "productAlreadyDelivered",
      "msg": "Product has already been delivered and cannot be used for a new shipment"
    },
    {
      "code": 6015,
      "name": "programDataDeserializationFailed",
      "msg": "Failed to deserialize program data account"
    },
    {
      "code": 6016,
      "name": "noUpgradeAuthority",
      "msg": "Program data account has no upgrade authority set"
    },
    {
      "code": 6017,
      "name": "invalidProgramData",
      "msg": "Invalid program data account"
    },
    {
      "code": 6018,
      "name": "unauthorizedActorForShipment",
      "msg": "Solo el hub/carrier/sender/recipient asignado puede modificar este envio"
    },
    {
      "code": 6019,
      "name": "invalidActorSequence",
      "msg": "La accion viola la secuencia esperada: sender -> hub -> carrier"
    }
  ],
  "types": [
    {
      "name": "actor",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "wallet",
            "type": "pubkey"
          },
          {
            "name": "firstName",
            "type": "string"
          },
          {
            "name": "lastName",
            "type": "string"
          },
          {
            "name": "cuit",
            "type": "string"
          },
          {
            "name": "address",
            "type": "string"
          },
          {
            "name": "phone",
            "type": "string"
          },
          {
            "name": "role",
            "type": {
              "defined": {
                "name": "actorRole"
              }
            }
          },
          {
            "name": "status",
            "type": {
              "defined": {
                "name": "actorStatus"
              }
            }
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "actorRole",
      "type": {
        "kind": "enum",
        "variants": [
          {
            "name": "sender"
          },
          {
            "name": "carrier"
          },
          {
            "name": "hub"
          },
          {
            "name": "recipient"
          },
          {
            "name": "inspector"
          }
        ]
      }
    },
    {
      "name": "actorStatus",
      "type": {
        "kind": "enum",
        "variants": [
          {
            "name": "pending"
          },
          {
            "name": "approved"
          },
          {
            "name": "rejected"
          }
        ]
      }
    },
    {
      "name": "checkpoint",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "id",
            "type": "u64"
          },
          {
            "name": "shipmentId",
            "type": "u64"
          },
          {
            "name": "actor",
            "type": "pubkey"
          },
          {
            "name": "location",
            "type": "string"
          },
          {
            "name": "checkpointType",
            "type": {
              "defined": {
                "name": "checkpointType"
              }
            }
          },
          {
            "name": "timestamp",
            "type": "i64"
          },
          {
            "name": "metadata",
            "type": "string"
          },
          {
            "name": "temperature",
            "type": "i16"
          },
          {
            "name": "humidity",
            "type": "u8"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "checkpointRecorded",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "checkpointId",
            "type": "u64"
          },
          {
            "name": "shipmentId",
            "type": "u64"
          },
          {
            "name": "checkpointType",
            "type": "u8"
          },
          {
            "name": "actor",
            "type": "pubkey"
          },
          {
            "name": "action",
            "type": "string"
          },
          {
            "name": "timestamp",
            "type": "i64"
          }
        ]
      }
    },
    {
      "name": "checkpointType",
      "type": {
        "kind": "enum",
        "variants": [
          {
            "name": "pickup"
          },
          {
            "name": "hubIn"
          },
          {
            "name": "hubOut"
          },
          {
            "name": "transit"
          },
          {
            "name": "deliveryAttempt"
          },
          {
            "name": "delivered"
          },
          {
            "name": "sensorData"
          }
        ]
      }
    },
    {
      "name": "deliveryConfirmed",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "shipmentId",
            "type": "u64"
          },
          {
            "name": "recipient",
            "type": "pubkey"
          },
          {
            "name": "action",
            "type": "string"
          },
          {
            "name": "timestamp",
            "type": "i64"
          }
        ]
      }
    },
    {
      "name": "geoLocation",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "id",
            "type": "u64"
          },
          {
            "name": "shipmentId",
            "type": "u64"
          },
          {
            "name": "latitude",
            "type": "i64"
          },
          {
            "name": "longitude",
            "type": "i64"
          },
          {
            "name": "timestamp",
            "type": "i64"
          },
          {
            "name": "actor",
            "type": "pubkey"
          },
          {
            "name": "actorRole",
            "type": {
              "defined": {
                "name": "actorRole"
              }
            }
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "geoLocationRecorded",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "geoId",
            "type": "u64"
          },
          {
            "name": "shipmentId",
            "type": "u64"
          },
          {
            "name": "latitude",
            "type": "i64"
          },
          {
            "name": "longitude",
            "type": "i64"
          },
          {
            "name": "action",
            "type": "string"
          },
          {
            "name": "timestamp",
            "type": "i64"
          }
        ]
      }
    },
    {
      "name": "incident",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "id",
            "type": "u64"
          },
          {
            "name": "shipmentId",
            "type": "u64"
          },
          {
            "name": "incidentType",
            "type": {
              "defined": {
                "name": "incidentType"
              }
            }
          },
          {
            "name": "reporter",
            "type": "pubkey"
          },
          {
            "name": "description",
            "type": "string"
          },
          {
            "name": "timestamp",
            "type": "i64"
          },
          {
            "name": "resolved",
            "type": "bool"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "incidentReported",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "incidentId",
            "type": "u64"
          },
          {
            "name": "shipmentId",
            "type": "u64"
          },
          {
            "name": "incidentType",
            "type": "u8"
          },
          {
            "name": "reporter",
            "type": "pubkey"
          },
          {
            "name": "action",
            "type": "string"
          },
          {
            "name": "timestamp",
            "type": "i64"
          }
        ]
      }
    },
    {
      "name": "incidentResolved",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "incidentId",
            "type": "u64"
          },
          {
            "name": "shipmentId",
            "type": "u64"
          },
          {
            "name": "resolver",
            "type": "pubkey"
          },
          {
            "name": "action",
            "type": "string"
          },
          {
            "name": "timestamp",
            "type": "i64"
          }
        ]
      }
    },
    {
      "name": "incidentType",
      "type": {
        "kind": "enum",
        "variants": [
          {
            "name": "delay"
          },
          {
            "name": "damage"
          },
          {
            "name": "lost"
          },
          {
            "name": "tempViolation"
          },
          {
            "name": "unauthorized"
          }
        ]
      }
    },
    {
      "name": "product",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "id",
            "type": "u64"
          },
          {
            "name": "name",
            "type": "string"
          },
          {
            "name": "price",
            "type": "u64"
          },
          {
            "name": "description",
            "type": "string"
          },
          {
            "name": "quantity",
            "type": "u32"
          },
          {
            "name": "sku",
            "type": "u16"
          },
          {
            "name": "purchaseDate",
            "type": "i64"
          },
          {
            "name": "isIot",
            "type": "bool"
          },
          {
            "name": "isDelivered",
            "type": "bool"
          },
          {
            "name": "wallet",
            "type": "pubkey"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "productDelivered",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "productId",
            "type": "u64"
          },
          {
            "name": "shipmentId",
            "type": "u64"
          },
          {
            "name": "action",
            "type": "string"
          },
          {
            "name": "timestamp",
            "type": "i64"
          }
        ]
      }
    },
    {
      "name": "productRegistered",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "productId",
            "type": "u64"
          },
          {
            "name": "name",
            "type": "string"
          },
          {
            "name": "action",
            "type": "string"
          },
          {
            "name": "timestamp",
            "type": "i64"
          }
        ]
      }
    },
    {
      "name": "programConfig",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "authority",
            "type": "pubkey"
          },
          {
            "name": "shipmentCount",
            "type": "u64"
          },
          {
            "name": "checkpointCount",
            "type": "u64"
          },
          {
            "name": "incidentCount",
            "type": "u64"
          },
          {
            "name": "productCount",
            "type": "u64"
          },
          {
            "name": "traceCount",
            "type": "u64"
          },
          {
            "name": "geoCount",
            "type": "u64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "roleApproved",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "wallet",
            "type": "pubkey"
          },
          {
            "name": "role",
            "type": "u8"
          },
          {
            "name": "action",
            "type": "string"
          },
          {
            "name": "timestamp",
            "type": "i64"
          }
        ]
      }
    },
    {
      "name": "roleRejected",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "wallet",
            "type": "pubkey"
          },
          {
            "name": "role",
            "type": "u8"
          },
          {
            "name": "action",
            "type": "string"
          },
          {
            "name": "timestamp",
            "type": "i64"
          }
        ]
      }
    },
    {
      "name": "roleRequested",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "wallet",
            "type": "pubkey"
          },
          {
            "name": "role",
            "type": "u8"
          },
          {
            "name": "action",
            "type": "string"
          },
          {
            "name": "timestamp",
            "type": "i64"
          }
        ]
      }
    },
    {
      "name": "shipment",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "id",
            "type": "u64"
          },
          {
            "name": "sender",
            "type": "pubkey"
          },
          {
            "name": "recipient",
            "type": "pubkey"
          },
          {
            "name": "carrier",
            "type": "pubkey"
          },
          {
            "name": "hub",
            "type": "pubkey"
          },
          {
            "name": "productId",
            "type": "u64"
          },
          {
            "name": "origin",
            "type": "string"
          },
          {
            "name": "destination",
            "type": "string"
          },
          {
            "name": "dateCreated",
            "type": "i64"
          },
          {
            "name": "dateDelivered",
            "type": "i64"
          },
          {
            "name": "status",
            "type": {
              "defined": {
                "name": "shipmentStatus"
              }
            }
          },
          {
            "name": "checkpointCount",
            "type": "u32"
          },
          {
            "name": "incidentCount",
            "type": "u32"
          },
          {
            "name": "requiresColdChain",
            "type": "bool"
          },
          {
            "name": "lastUpdated",
            "type": "i64"
          },
          {
            "name": "lastActorRole",
            "type": {
              "defined": {
                "name": "actorRole"
              }
            }
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "shipmentCreated",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "shipmentId",
            "type": "u64"
          },
          {
            "name": "sender",
            "type": "pubkey"
          },
          {
            "name": "productId",
            "type": "u64"
          },
          {
            "name": "action",
            "type": "string"
          },
          {
            "name": "timestamp",
            "type": "i64"
          }
        ]
      }
    },
    {
      "name": "shipmentStatus",
      "type": {
        "kind": "enum",
        "variants": [
          {
            "name": "created"
          },
          {
            "name": "inTransit"
          },
          {
            "name": "hubIn"
          },
          {
            "name": "pending"
          },
          {
            "name": "hubOut"
          },
          {
            "name": "deliveryAttempt"
          },
          {
            "name": "delivered"
          },
          {
            "name": "returned"
          },
          {
            "name": "cancelled"
          }
        ]
      }
    },
    {
      "name": "shipmentStatusChanged",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "shipmentId",
            "type": "u64"
          },
          {
            "name": "previousStatus",
            "type": "u8"
          },
          {
            "name": "newStatus",
            "type": "u8"
          },
          {
            "name": "actor",
            "type": "pubkey"
          },
          {
            "name": "action",
            "type": "string"
          },
          {
            "name": "timestamp",
            "type": "i64"
          }
        ]
      }
    },
    {
      "name": "tempViolationDetected",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "shipmentId",
            "type": "u64"
          },
          {
            "name": "temperature",
            "type": "i16"
          },
          {
            "name": "checkpointId",
            "type": "u64"
          },
          {
            "name": "action",
            "type": "string"
          },
          {
            "name": "timestamp",
            "type": "i64"
          }
        ]
      }
    },
    {
      "name": "traceRecord",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "id",
            "type": "u64"
          },
          {
            "name": "shipmentId",
            "type": "u64"
          },
          {
            "name": "productId",
            "type": "u64"
          },
          {
            "name": "actor",
            "type": "pubkey"
          },
          {
            "name": "action",
            "type": "string"
          },
          {
            "name": "previousStatus",
            "type": {
              "defined": {
                "name": "shipmentStatus"
              }
            }
          },
          {
            "name": "newStatus",
            "type": {
              "defined": {
                "name": "shipmentStatus"
              }
            }
          },
          {
            "name": "timestamp",
            "type": "i64"
          },
          {
            "name": "details",
            "type": "string"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    }
  ]
};
