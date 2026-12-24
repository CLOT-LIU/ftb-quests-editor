// 内置图标兜底资源（仅在整合包自身缺少对应模型/贴图时使用，本地资源始终优先）。
// 来源：
// - Dungeons Gear（Infamous-Misadventures/Dungeons-Gear@9ba0075 公开仓库）52 个 Specialization 任务物品
// - Majrusz's Progressive Difficulty（Modrinth 1.20.1 发布包）pillager_treasure_bag
// - Enigmatic Legacy（Modrinth 1.20.1 发布包）twisted_potion
// - Creatures and Beasts（bonsaistudi0s/Creatures_And_Beasts 公开仓库）cinder_sword
// - Nutritional Balance（dannydjdk/Nutritional-Balance 公开仓库）lunchbox
// - Forge（libraries 中的 forge-1.20.1-47.4.22-universal.jar）：forge:item/bucket、bucket_drip 与液体遮罩贴图，
//   供 forge:fluid_container 模组桶（如 terramity:prism_solution_bucket）合成桶身与液体
(function (root) {
  root.MC_EMBEDDED_ASSETS = {
  "models": {
    "dungeons_gear:item/light_feather": {
      "credit": "Made with Blockbench",
      "parent": "item/generated",
      "textures": {
        "layer0": "dungeons_gear:item/light_feather"
      },
      "gui_light": "front",
      "display": {
        "thirdperson_righthand": {
          "rotation": [
            0,
            0,
            45
          ],
          "translation": [
            0,
            3,
            1.5
          ]
        },
        "thirdperson_lefthand": {
          "rotation": [
            0,
            0,
            -45
          ],
          "translation": [
            0,
            3,
            1.5
          ]
        },
        "firstperson_righthand": {
          "rotation": [
            0,
            90,
            45
          ],
          "translation": [
            0,
            4,
            0
          ]
        },
        "firstperson_lefthand": {
          "rotation": [
            0,
            -90,
            -45
          ],
          "translation": [
            0,
            4,
            0
          ]
        },
        "gui": {
          "scale": [
            1.5,
            1.5,
            1.5
          ]
        },
        "fixed": {
          "scale": [
            1.5,
            1.5,
            1.5
          ]
        }
      }
    },
    "dungeons_gear:item/moon_dagger": {
      "credit": "Made with Blockbench",
      "parent": "item/handheld",
      "textures": {
        "layer0": "dungeons_gear:item/moon_dagger"
      },
      "gui_light": "front",
      "display": {
        "thirdperson_righthand": {
          "rotation": [
            0,
            90,
            45
          ],
          "translation": [
            0,
            3,
            1.5
          ],
          "scale": [
            2,
            2,
            1
          ]
        },
        "thirdperson_lefthand": {
          "rotation": [
            0,
            -90,
            -45
          ],
          "translation": [
            0,
            3,
            1.5
          ],
          "scale": [
            2,
            2,
            1
          ]
        },
        "firstperson_righthand": {
          "rotation": [
            0,
            90,
            45
          ],
          "translation": [
            0,
            2,
            0
          ],
          "scale": [
            2,
            2,
            1
          ]
        },
        "firstperson_lefthand": {
          "rotation": [
            0,
            -90,
            -45
          ],
          "translation": [
            0,
            2,
            0
          ],
          "scale": [
            2,
            2,
            1
          ]
        },
        "gui": {
          "scale": [
            1.5,
            1.5,
            1.5
          ]
        },
        "fixed": {
          "scale": [
            1.5,
            1.5,
            1.5
          ]
        }
      }
    },
    "dungeons_gear:item/hunting_bow": {
      "credit": "Made with Blockbench",
      "parent": "item/generated",
      "textures": {
        "layer0": "dungeons_gear:item/hunting_bow"
      },
      "gui_light": "front",
      "overrides": [
        {
          "predicate": {
            "pulling": 1
          },
          "model": "dungeons_gear:item/hunting_bow_pulling_0"
        },
        {
          "predicate": {
            "pulling": 1,
            "pull": 0.65
          },
          "model": "dungeons_gear:item/hunting_bow_pulling_1"
        },
        {
          "predicate": {
            "pulling": 1,
            "pull": 0.9
          },
          "model": "dungeons_gear:item/hunting_bow_pulling_2"
        }
      ],
      "display": {
        "thirdperson_righthand": {
          "rotation": [
            -80,
            260,
            -40
          ],
          "translation": [
            -1,
            -2,
            2.5
          ],
          "scale": [
            2,
            2,
            1
          ]
        },
        "thirdperson_lefthand": {
          "rotation": [
            -80,
            -280,
            40
          ],
          "translation": [
            -1,
            -2,
            2.5
          ],
          "scale": [
            2,
            2,
            1
          ]
        },
        "firstperson_righthand": {
          "rotation": [
            0,
            -90,
            25
          ],
          "translation": [
            1.13,
            3.2,
            1.13
          ],
          "scale": [
            2,
            2,
            1
          ]
        },
        "firstperson_lefthand": {
          "rotation": [
            0,
            90,
            -25
          ],
          "translation": [
            1.13,
            3.2,
            1.13
          ],
          "scale": [
            2,
            2,
            1
          ]
        },
        "gui": {
          "scale": [
            1.75,
            1.75,
            1.75
          ]
        },
        "fixed": {
          "scale": [
            1.75,
            1.75,
            1.75
          ]
        }
      }
    },
    "dungeons_gear:item/boots_of_swiftness": {
      "credit": "Made with Blockbench",
      "texture_size": [
        19,
        19
      ],
      "textures": {
        "0": "dungeons_gear:item/boots_of_swiftness",
        "particle": "dungeons_gear:item/boots_of_swiftness"
      },
      "elements": [
        {
          "name": "Boot",
          "from": [
            6,
            0,
            6
          ],
          "to": [
            10,
            2,
            11
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              16,
              8,
              14
            ]
          },
          "faces": {
            "north": {
              "uv": [
                0,
                10.10526,
                3.36842,
                11.78947
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                10.94737,
                10.10526,
                15.15789,
                11.78947
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                7.57895,
                10.10526,
                10.94737,
                11.78947
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                3.36842,
                10.10526,
                7.57895,
                11.78947
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                7.57895,
                16,
                4.21053,
                11.78947
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                10.94737,
                11.78947,
                7.57895,
                16
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "Boot",
          "from": [
            6,
            2,
            7
          ],
          "to": [
            10,
            6,
            11
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              14,
              10,
              15
            ]
          },
          "faces": {
            "north": {
              "uv": [
                3.36842,
                3.36842,
                6.73684,
                6.73684
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                6.73684,
                3.36842,
                10.10526,
                6.73684
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                10.10526,
                3.36842,
                13.47368,
                6.73684
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                0,
                3.36842,
                3.36842,
                6.73684
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.10526,
                3.36842,
                6.73684,
                0
              ],
              "rotation": 270,
              "texture": "#0"
            },
            "down": {
              "uv": [
                10.10526,
                6.73684,
                6.73684,
                10.10526
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "Feather",
          "from": [
            5.75,
            3,
            8
          ],
          "to": [
            5.75,
            6,
            13
          ],
          "rotation": {
            "angle": -22.5,
            "axis": "x",
            "origin": [
              8,
              6,
              9
            ]
          },
          "faces": {
            "north": {
              "uv": [
                0,
                0,
                3.78947,
                1.68421
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                1.68421,
                0,
                5.89474,
                2.52632
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                0,
                0,
                3.78947,
                1.68421
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                10.94737,
                0,
                15.15789,
                2.52632
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0,
                0,
                3.36842,
                1.68421
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                0,
                3.36842,
                1.68421
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "Feather",
          "from": [
            10.25,
            3,
            8
          ],
          "to": [
            10.25,
            6,
            13
          ],
          "rotation": {
            "angle": -22.5,
            "axis": "x",
            "origin": [
              8,
              6,
              9
            ]
          },
          "faces": {
            "north": {
              "uv": [
                3.78947,
                0,
                0,
                1.68421
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                15.15789,
                0,
                10.94737,
                2.52632
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                3.78947,
                0,
                0,
                1.68421
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                5.89474,
                0,
                1.68421,
                2.52632
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                3.36842,
                0,
                0,
                1.68421
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                3.36842,
                0,
                0,
                1.68421
              ],
              "texture": "#0"
            }
          }
        }
      ],
      "display": {
        "thirdperson_righthand": {
          "rotation": [
            0,
            18,
            0
          ],
          "translation": [
            -1,
            3.5,
            -1
          ]
        },
        "thirdperson_lefthand": {
          "rotation": [
            0,
            18,
            0
          ],
          "translation": [
            -1,
            3.5,
            -1
          ]
        },
        "firstperson_righthand": {
          "rotation": [
            0,
            28,
            0
          ],
          "translation": [
            0.5,
            8.25,
            0.75
          ]
        },
        "firstperson_lefthand": {
          "rotation": [
            0,
            28,
            0
          ],
          "translation": [
            0.75,
            8.25,
            0.75
          ]
        },
        "ground": {
          "translation": [
            0.25,
            7.5,
            -0.5
          ],
          "scale": [
            1.5,
            1.5,
            1.5
          ]
        },
        "gui": {
          "rotation": [
            23,
            130,
            0
          ],
          "translation": [
            -1.25,
            5.75,
            0
          ],
          "scale": [
            1.6,
            1.6,
            1.6
          ]
        },
        "head": {
          "rotation": [
            157,
            -180,
            0
          ],
          "translation": [
            -0.5,
            3.25,
            -2.25
          ],
          "scale": [
            1.5,
            1.5,
            1.5
          ]
        },
        "fixed": {
          "rotation": [
            0,
            -90,
            0
          ],
          "translation": [
            2,
            10,
            0
          ],
          "scale": [
            2,
            2,
            2
          ]
        }
      }
    },
    "dungeons_gear:item/gong_of_weakening": {
      "credit": "Made with Blockbench",
      "texture_size": [
        48,
        16
      ],
      "textures": {
        "0": "dungeons_gear:item/gong_of_weakening",
        "particle": "dungeons_gear:item/gong_of_weakening"
      },
      "elements": [
        {
          "name": "gong",
          "from": [
            6.5,
            7.5,
            7.75
          ],
          "to": [
            9.5,
            8,
            8.25
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              -0.5,
              0,
              0.75
            ]
          },
          "faces": {
            "north": {
              "uv": [
                1.66667,
                0,
                3.66667,
                1
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                7.66667,
                0,
                8,
                1
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                7,
                0,
                9,
                1
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                8,
                0,
                8.33333,
                1
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                7.66667,
                0,
                8.66667,
                1
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                0,
                1,
                0.5
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "gong",
          "from": [
            5.5,
            7,
            7.75
          ],
          "to": [
            10.5,
            7.5,
            8.25
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              -0.5,
              0,
              0.75
            ]
          },
          "faces": {
            "north": {
              "uv": [
                1,
                1,
                4.33333,
                2
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                7.66667,
                0,
                8,
                1
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                6.33333,
                1,
                9.66667,
                2
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                7.33333,
                0,
                7.66667,
                1
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                7.33333,
                0,
                8,
                1
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                7.33333,
                0,
                7.66667,
                1
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "gong",
          "from": [
            5,
            6.5,
            7.75
          ],
          "to": [
            11,
            7,
            8.25
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              -0.5,
              0,
              0.75
            ]
          },
          "faces": {
            "north": {
              "uv": [
                0.66667,
                2,
                4.66667,
                3
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                7.66667,
                0,
                8,
                1
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                6,
                2,
                10,
                3
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                7.33333,
                0,
                7.66667,
                1
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                7.33333,
                0,
                8,
                1
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                7.33333,
                0,
                7.66667,
                1
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "gong",
          "from": [
            4.5,
            5.5,
            7.75
          ],
          "to": [
            11.5,
            6.5,
            8.25
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              -0.5,
              0,
              0.75
            ]
          },
          "faces": {
            "north": {
              "uv": [
                0.33333,
                3,
                5,
                5
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                7.66667,
                0,
                8,
                1
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                5.66667,
                3,
                10.33333,
                5
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                7.33333,
                0,
                7.66667,
                1
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                7.33333,
                0,
                8,
                1
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                7.33333,
                0,
                7.66667,
                1
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "gong",
          "from": [
            4,
            2.5,
            7.75
          ],
          "to": [
            12,
            5.5,
            8.25
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              -0.5,
              0,
              0.75
            ]
          },
          "faces": {
            "north": {
              "uv": [
                0,
                5,
                5.33333,
                11
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                7.33333,
                0,
                8.33333,
                1
              ],
              "rotation": 270,
              "texture": "#0"
            },
            "south": {
              "uv": [
                5.33333,
                5,
                10.66667,
                11
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                7.33333,
                0,
                7.66667,
                1
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                7.33333,
                0,
                8,
                1
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                7.33333,
                0,
                7.66667,
                1
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "gong",
          "from": [
            4.5,
            1.5,
            7.75
          ],
          "to": [
            11.5,
            2.5,
            8.25
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              -0.5,
              0,
              0.75
            ]
          },
          "faces": {
            "north": {
              "uv": [
                0.33333,
                11,
                5,
                13
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                7.33333,
                0,
                7.66667,
                1
              ],
              "rotation": 270,
              "texture": "#0"
            },
            "south": {
              "uv": [
                5.66667,
                11,
                10.33333,
                13
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                7.33333,
                0,
                7.66667,
                1
              ],
              "rotation": 270,
              "texture": "#0"
            },
            "up": {
              "uv": [
                7.33333,
                0,
                8,
                1
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                7.33333,
                0,
                7.66667,
                1
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "gong",
          "from": [
            5,
            1,
            7.75
          ],
          "to": [
            11,
            1.5,
            8.25
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              -0.5,
              0,
              0.75
            ]
          },
          "faces": {
            "north": {
              "uv": [
                0.66667,
                13,
                4.66667,
                14
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                7.33333,
                0,
                7.66667,
                1
              ],
              "rotation": 270,
              "texture": "#0"
            },
            "south": {
              "uv": [
                6,
                13,
                10,
                14
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                7.33333,
                0,
                7.66667,
                1
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                7.33333,
                0,
                8,
                1
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                7.33333,
                0,
                7.66667,
                1
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "gong",
          "from": [
            5.5,
            0.5,
            7.75
          ],
          "to": [
            10.5,
            1,
            8.25
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              -0.5,
              0,
              0.75
            ]
          },
          "faces": {
            "north": {
              "uv": [
                1,
                14,
                4.33333,
                15
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                7.33333,
                0,
                7.66667,
                1
              ],
              "rotation": 270,
              "texture": "#0"
            },
            "south": {
              "uv": [
                6.33333,
                14,
                9.66667,
                15
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                7.33333,
                0,
                7.66667,
                1
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                7.33333,
                0,
                8,
                1
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                7.33333,
                0,
                7.66667,
                1
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "gong",
          "from": [
            6.5,
            0,
            7.75
          ],
          "to": [
            9.5,
            0.5,
            8.25
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              -0.5,
              0,
              0.75
            ]
          },
          "faces": {
            "north": {
              "uv": [
                1.66667,
                15,
                3.66667,
                16
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                7.33333,
                0,
                7.66667,
                1
              ],
              "rotation": 270,
              "texture": "#0"
            },
            "south": {
              "uv": [
                7,
                15,
                9,
                16
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                7.33333,
                0,
                7.66667,
                1
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                7.33333,
                0,
                8,
                1
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                7.33333,
                0,
                7.66667,
                1
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "drumstick",
          "from": [
            3.5,
            5,
            7.25
          ],
          "to": [
            5,
            6.5,
            7.75
          ],
          "rotation": {
            "angle": -22.5,
            "axis": "z",
            "origin": [
              3,
              0.5,
              7.75
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.66667,
                0,
                11.66667,
                3
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                10.66667,
                0,
                11,
                3
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                10.66667,
                0,
                11.66667,
                3
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                11.33333,
                0,
                11.66667,
                3
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.66667,
                0,
                11,
                3
              ],
              "rotation": 270,
              "texture": "#0"
            },
            "down": {
              "uv": [
                11.33333,
                0,
                11.66667,
                3
              ],
              "rotation": 270,
              "texture": "#0"
            }
          }
        },
        {
          "name": "drumstick",
          "from": [
            4,
            0.5,
            7.25
          ],
          "to": [
            4.5,
            5,
            7.75
          ],
          "rotation": {
            "angle": -22.5,
            "axis": "z",
            "origin": [
              3,
              0.5,
              7.75
            ]
          },
          "faces": {
            "north": {
              "uv": [
                11,
                3,
                11.33333,
                12
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                11.33333,
                3,
                11.66667,
                12
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                11,
                3,
                11.33333,
                12
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                11.33333,
                3,
                11.66667,
                12
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                11,
                3,
                11.33333,
                4
              ],
              "rotation": 270,
              "texture": "#0"
            },
            "down": {
              "uv": [
                11,
                11,
                11.33333,
                12
              ],
              "rotation": 270,
              "texture": "#0"
            }
          }
        },
        {
          "name": "strap",
          "from": [
            5,
            6,
            8.25
          ],
          "to": [
            5.5,
            9,
            8.75
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              5.5,
              6,
              8.75
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.66667,
                5,
                11,
                11
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                10.66667,
                5,
                11,
                11
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                10.66667,
                5,
                11,
                11
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                10.66667,
                5,
                11,
                11
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.66667,
                5,
                11,
                6
              ],
              "rotation": 270,
              "texture": "#0"
            },
            "down": {
              "uv": [
                10.66667,
                10,
                11,
                11
              ],
              "rotation": 270,
              "texture": "#0"
            }
          }
        },
        {
          "name": "strap",
          "from": [
            10.5,
            6,
            8.25
          ],
          "to": [
            11,
            9,
            8.75
          ],
          "rotation": {
            "angle": 22.5,
            "axis": "z",
            "origin": [
              10.5,
              6,
              8.75
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.66667,
                5,
                11,
                11
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                10.66667,
                5,
                11,
                11
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                10.66667,
                5,
                11,
                11
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                10.66667,
                5,
                11,
                11
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.66667,
                5,
                11,
                6
              ],
              "rotation": 270,
              "texture": "#0"
            },
            "down": {
              "uv": [
                10.66667,
                10,
                11,
                11
              ],
              "rotation": 270,
              "texture": "#0"
            }
          }
        }
      ],
      "display": {
        "thirdperson_righthand": {
          "rotation": [
            40,
            0,
            -17
          ],
          "translation": [
            0.5,
            1.25,
            1.25
          ],
          "scale": [
            1.25,
            1.25,
            1.25
          ]
        },
        "thirdperson_lefthand": {
          "rotation": [
            40,
            0,
            -17
          ],
          "translation": [
            0.5,
            1.25,
            1.25
          ],
          "scale": [
            1.25,
            1.25,
            1.25
          ]
        },
        "firstperson_righthand": {
          "rotation": [
            0,
            95,
            0
          ],
          "translation": [
            4.75,
            7,
            -1
          ],
          "scale": [
            1.2,
            1.2,
            1.2
          ]
        },
        "firstperson_lefthand": {
          "rotation": [
            0,
            95,
            0
          ],
          "translation": [
            4.75,
            7,
            -1
          ],
          "scale": [
            1.2,
            1.2,
            1.2
          ]
        },
        "ground": {
          "rotation": [
            90,
            0,
            0
          ],
          "translation": [
            0,
            -3.5,
            5.5
          ],
          "scale": [
            1.4,
            1.4,
            1.4
          ]
        },
        "gui": {
          "rotation": [
            -10,
            156.5,
            27
          ],
          "translation": [
            2.25,
            5.5,
            0
          ],
          "scale": [
            1.5,
            1.5,
            1.5
          ]
        },
        "head": {
          "translation": [
            0,
            5.75,
            -7
          ],
          "scale": [
            1.85,
            1.85,
            1.85
          ]
        },
        "fixed": {
          "translation": [
            0,
            8.25,
            -0.5
          ],
          "scale": [
            2.1,
            2.1,
            2.1
          ]
        }
      }
    },
    "dungeons_gear:item/iron_hide_amulet": {
      "credit": "Made with Blockbench",
      "texture_size": [
        48,
        32
      ],
      "textures": {
        "0": "dungeons_gear:item/iron_hide_amulet",
        "particle": "dungeons_gear:item/iron_hide_amulet"
      },
      "elements": [
        {
          "name": "frame",
          "from": [
            3.5,
            0,
            7
          ],
          "to": [
            13,
            9.5,
            8
          ],
          "faces": {
            "north": {
              "uv": [
                0,
                0,
                6.33333,
                9.5
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                6.33333,
                0,
                7,
                9.5
              ],
              "rotation": 180,
              "texture": "#0"
            },
            "south": {
              "uv": [
                7,
                6.5,
                13.33333,
                16
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                6.33333,
                0,
                7,
                9.5
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                7,
                5.5,
                13.33333,
                6.5
              ],
              "rotation": 180,
              "texture": "#0"
            },
            "down": {
              "uv": [
                6.33333,
                0,
                7,
                9.5
              ],
              "rotation": 270,
              "texture": "#0"
            }
          }
        },
        {
          "name": "gem",
          "from": [
            5.9,
            2.5,
            6.5
          ],
          "to": [
            10.5,
            7.1,
            7
          ],
          "faces": {
            "north": {
              "uv": [
                7.33333,
                0.5,
                10.33333,
                5
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                7,
                0.5,
                7.33333,
                5
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                2.33333,
                3.5,
                4,
                6
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                10.33333,
                0.5,
                10.66667,
                5
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                7.33333,
                0,
                10.33333,
                0.5
              ],
              "rotation": 180,
              "texture": "#0"
            },
            "down": {
              "uv": [
                7.33333,
                5,
                10.33333,
                5.5
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "link",
          "from": [
            9,
            9.5,
            7.45
          ],
          "to": [
            9.5,
            12.5,
            7.95
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8.25,
              13,
              7.7
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.66667,
                1,
                11,
                4
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                12.33333,
                1,
                12.66667,
                4
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                12,
                1,
                12.33333,
                4
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                12.66667,
                1,
                13,
                4
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                12.33333,
                0.5,
                12.66667,
                1
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                12.33333,
                0.5,
                12.66667,
                1
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "link",
          "from": [
            7,
            9.5,
            7.45
          ],
          "to": [
            7.5,
            12.5,
            7.95
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8.25,
              13,
              7.7
            ]
          },
          "faces": {
            "north": {
              "uv": [
                12,
                1,
                12.33333,
                4
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                12.66667,
                1,
                13,
                4
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                10.66667,
                1,
                11,
                4
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                12.33333,
                1,
                12.66667,
                4
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                12.33333,
                0.5,
                12.66667,
                1
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                12.33333,
                0.5,
                12.66667,
                1
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "link",
          "from": [
            7,
            12.5,
            7.45
          ],
          "to": [
            9.5,
            13,
            7.95
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8.25,
              13,
              7.7
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.66667,
                0.5,
                12.33333,
                1
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                12.33333,
                0.5,
                12.66667,
                1
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                10.66667,
                0.5,
                12.33333,
                1
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                12.33333,
                0.5,
                12.66667,
                1
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.66667,
                0,
                12.33333,
                0.5
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                10.66667,
                4,
                12.33333,
                4.5
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "link",
          "from": [
            5.35,
            10.9,
            8.7
          ],
          "to": [
            5.85,
            13.4,
            9.2
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              4.75,
              10,
              7.7
            ]
          },
          "faces": {
            "north": {
              "uv": [
                12.66667,
                1,
                13,
                4
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                10.66667,
                1,
                11,
                3.5
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                12.33333,
                1,
                12.66667,
                4
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                12,
                1,
                12.33333,
                3.5
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                12.33333,
                0.5,
                12.66667,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                12.33333,
                0.5,
                12.66667,
                1
              ],
              "rotation": 270,
              "texture": "#0"
            }
          }
        },
        {
          "name": "link",
          "from": [
            5.35,
            10.9,
            6.7
          ],
          "to": [
            5.85,
            13.4,
            7.2
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              4.75,
              10,
              7.7
            ]
          },
          "faces": {
            "north": {
              "uv": [
                12.33333,
                1,
                12.66667,
                4
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                12,
                1,
                12.33333,
                3.5
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                12.66667,
                1,
                13,
                4
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                10.66667,
                1,
                11,
                3.5
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                12.33333,
                0.5,
                12.66667,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                12.33333,
                0.5,
                12.66667,
                1
              ],
              "rotation": 270,
              "texture": "#0"
            }
          }
        },
        {
          "name": "link",
          "from": [
            5.35,
            13.4,
            6.7
          ],
          "to": [
            5.85,
            13.9,
            9.2
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              4.75,
              10,
              7.7
            ]
          },
          "faces": {
            "north": {
              "uv": [
                12.33333,
                0.5,
                12.66667,
                1
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                10.66667,
                0.5,
                12.33333,
                1
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                12.33333,
                0.5,
                12.66667,
                1
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                10.66667,
                0.5,
                12.33333,
                1
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.66667,
                0,
                12.33333,
                0.5
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                10.66667,
                4,
                12.33333,
                4.5
              ],
              "rotation": 270,
              "texture": "#0"
            }
          }
        },
        {
          "name": "link",
          "from": [
            5.35,
            10.4,
            6.7
          ],
          "to": [
            5.85,
            10.9,
            9.2
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              4.75,
              10,
              7.7
            ]
          },
          "faces": {
            "north": {
              "uv": [
                12.33333,
                3.5,
                12.66667,
                4
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                10.66667,
                3.5,
                12.33333,
                4
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                12.33333,
                3.5,
                12.66667,
                4
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                10.66667,
                3.5,
                12.33333,
                4
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.66667,
                0,
                12.33333,
                0.5
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                10.66667,
                4,
                12.33333,
                4.5
              ],
              "rotation": 270,
              "texture": "#0"
            }
          }
        },
        {
          "name": "link",
          "from": [
            6.15,
            7.75,
            8
          ],
          "to": [
            6.65,
            10.25,
            8.5
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8.25,
              13,
              7.75
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.66667,
                1,
                11,
                3.5
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                12.33333,
                1,
                12.66667,
                4
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                12,
                1,
                12.33333,
                3.5
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                12.66667,
                1,
                13,
                4
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                12.33333,
                0.5,
                12.66667,
                1
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                12.33333,
                0.5,
                12.66667,
                1
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "link",
          "from": [
            4.15,
            7.75,
            8
          ],
          "to": [
            4.65,
            10.25,
            8.5
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8.25,
              13,
              7.75
            ]
          },
          "faces": {
            "north": {
              "uv": [
                12,
                1,
                12.33333,
                3.5
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                12.66667,
                1,
                13,
                4
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                10.66667,
                1,
                11,
                3.5
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                12.33333,
                1,
                12.66667,
                4
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                12.33333,
                0.5,
                12.66667,
                1
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                12.33333,
                0.5,
                12.66667,
                1
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "link",
          "from": [
            4.15,
            10.25,
            8
          ],
          "to": [
            6.65,
            10.75,
            8.5
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8.25,
              13,
              7.75
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.66667,
                0.5,
                12.33333,
                1
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                12.33333,
                0.5,
                12.66667,
                1
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                10.66667,
                0.5,
                12.33333,
                1
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                12.33333,
                0.5,
                12.66667,
                1
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.66667,
                0,
                12.33333,
                0.5
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                10.66667,
                4,
                12.33333,
                4.5
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "link",
          "from": [
            4.15,
            7.25,
            8
          ],
          "to": [
            6.65,
            7.75,
            8.5
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8.25,
              13,
              7.75
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.66667,
                3.5,
                12.33333,
                4
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                12.33333,
                3.5,
                12.66667,
                4
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                10.66667,
                3.5,
                12.33333,
                4
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                12.33333,
                3.5,
                12.66667,
                4
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.66667,
                0,
                12.33333,
                0.5
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                10.66667,
                4,
                12.33333,
                4.5
              ],
              "texture": "#0"
            }
          }
        }
      ],
      "display": {
        "thirdperson_righthand": {
          "rotation": [
            0,
            28,
            0
          ],
          "translation": [
            0,
            0,
            -0.25
          ],
          "scale": [
            0.9,
            0.9,
            0.9
          ]
        },
        "thirdperson_lefthand": {
          "rotation": [
            0,
            28,
            0
          ],
          "translation": [
            0,
            0,
            -0.25
          ],
          "scale": [
            0.9,
            0.9,
            0.9
          ]
        },
        "firstperson_righthand": {
          "rotation": [
            22.5,
            91,
            -15
          ],
          "translation": [
            3.25,
            3.75,
            0.5
          ]
        },
        "firstperson_lefthand": {
          "rotation": [
            22.5,
            91,
            -15
          ],
          "translation": [
            3.25,
            3.75,
            0.5
          ]
        },
        "ground": {
          "rotation": [
            90,
            0,
            0
          ],
          "translation": [
            -0.25,
            -3,
            2.75
          ]
        },
        "gui": {
          "rotation": [
            -13.5,
            150,
            12.5
          ],
          "translation": [
            0.75,
            1.75,
            0
          ],
          "scale": [
            1.16,
            1.16,
            1.16
          ]
        },
        "head": {
          "rotation": [
            90,
            0,
            25
          ],
          "translation": [
            -2.5,
            6.5,
            2.25
          ]
        },
        "fixed": {
          "translation": [
            -0.5,
            2.25,
            0.25
          ],
          "scale": [
            1.48,
            1.48,
            1.48
          ]
        }
      }
    },
    "dungeons_gear:item/fighters_binding": {
      "credit": "Made with Blockbench",
      "textures": {
        "0": "dungeons_gear:item/fighters_binding",
        "particle": "dungeons_gear:item/fighters_binding"
      },
      "elements": [
        {
          "from": [
            0,
            0,
            0
          ],
          "to": [
            1,
            1,
            1
          ],
          "faces": {
            "north": {
              "uv": [
                7,
                8,
                8,
                9
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                8,
                8,
                9,
                9
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            0,
            1,
            0
          ],
          "to": [
            1,
            2,
            1
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8,
              9,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                7,
                7,
                8,
                8
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                8,
                7,
                9,
                8
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            0,
            2,
            0
          ],
          "to": [
            1,
            3,
            1
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8,
              10,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                7,
                5,
                8,
                6
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                8,
                6,
                9,
                7
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            0,
            3,
            0
          ],
          "to": [
            1,
            4,
            1
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8,
              11,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                7,
                5,
                8,
                6
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                8,
                5,
                9,
                6
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            0,
            4,
            0
          ],
          "to": [
            1,
            5,
            1
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8,
              12,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                7,
                4,
                8,
                5
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                8,
                4,
                9,
                5
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                7,
                3,
                8,
                4
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            1,
            0,
            0
          ],
          "to": [
            2,
            1,
            1
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              9,
              8,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                6,
                8,
                7,
                9
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            2,
            0,
            0
          ],
          "to": [
            3,
            1,
            1
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              10,
              8,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                5,
                8,
                6,
                9
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            3,
            0,
            0
          ],
          "to": [
            4,
            1,
            1
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              11,
              8,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                4,
                8,
                5,
                9
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                3,
                8,
                4,
                9
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            1,
            1,
            0
          ],
          "to": [
            2,
            2,
            1
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              9,
              9,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                6,
                7,
                7,
                8
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            2,
            1,
            0
          ],
          "to": [
            3,
            2,
            1
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              10,
              9,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                5,
                7,
                6,
                8
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            3,
            1,
            0
          ],
          "to": [
            4,
            2,
            1
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              11,
              9,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                4,
                7,
                5,
                8
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                3,
                7,
                4,
                8
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            1,
            2,
            0
          ],
          "to": [
            2,
            3,
            1
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              9,
              10,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                6,
                6,
                7,
                7
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            2,
            2,
            0
          ],
          "to": [
            3,
            3,
            1
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              10,
              10,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                5,
                6,
                6,
                7
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            3,
            2,
            0
          ],
          "to": [
            4,
            3,
            1
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              11,
              10,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                4,
                6,
                5,
                7
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                3,
                6,
                4,
                7
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            1,
            3,
            0
          ],
          "to": [
            2,
            4,
            1
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              9,
              11,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                6,
                5,
                7,
                6
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            2,
            3,
            0
          ],
          "to": [
            3,
            4,
            1
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              10,
              11,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                5,
                5,
                6,
                6
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            3,
            3,
            0
          ],
          "to": [
            4,
            4,
            1
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              11,
              11,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                4,
                5,
                5,
                6
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                3,
                5,
                4,
                6
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            1,
            4,
            0
          ],
          "to": [
            2,
            5,
            1
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              9,
              12,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                6,
                4,
                7,
                5
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                6,
                3,
                7,
                4
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            2,
            4,
            0
          ],
          "to": [
            3,
            5,
            1
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              10,
              12,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                5,
                4,
                6,
                5
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                5,
                3,
                6,
                4
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            3,
            4,
            0
          ],
          "to": [
            4,
            5,
            1
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              11,
              12,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                4,
                4,
                5,
                5
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                3,
                4,
                4,
                5
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                4,
                3,
                5,
                4
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            0,
            0,
            1
          ],
          "to": [
            1,
            1,
            2
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8,
              8,
              9
            ]
          },
          "faces": {
            "west": {
              "uv": [
                9,
                8,
                10,
                9
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            0,
            0,
            2
          ],
          "to": [
            1,
            1,
            3
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8,
              8,
              10
            ]
          },
          "faces": {
            "west": {
              "uv": [
                10,
                8,
                11,
                9
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            0,
            0,
            3
          ],
          "to": [
            1,
            1,
            4
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8,
              8,
              11
            ]
          },
          "faces": {
            "south": {
              "uv": [
                12,
                8,
                13,
                9
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                11,
                8,
                12,
                9
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            0,
            1,
            1
          ],
          "to": [
            1,
            2,
            2
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8,
              9,
              9
            ]
          },
          "faces": {
            "west": {
              "uv": [
                9,
                7,
                10,
                8
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            0,
            1,
            2
          ],
          "to": [
            1,
            2,
            3
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8,
              9,
              10
            ]
          },
          "faces": {
            "west": {
              "uv": [
                10,
                7,
                11,
                8
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            0,
            1,
            3
          ],
          "to": [
            1,
            2,
            4
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8,
              9,
              11
            ]
          },
          "faces": {
            "south": {
              "uv": [
                12,
                7,
                13,
                8
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                11,
                7,
                12,
                8
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            0,
            2,
            1
          ],
          "to": [
            1,
            3,
            2
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8,
              10,
              9
            ]
          },
          "faces": {
            "west": {
              "uv": [
                8,
                6,
                9,
                7
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            0,
            2,
            2
          ],
          "to": [
            1,
            3,
            3
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8,
              10,
              10
            ]
          },
          "faces": {
            "west": {
              "uv": [
                10,
                6,
                11,
                7
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            0,
            3,
            1
          ],
          "to": [
            1,
            4,
            2
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8,
              11,
              9
            ]
          },
          "faces": {
            "west": {
              "uv": [
                9,
                5,
                10,
                6
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            0,
            3,
            2
          ],
          "to": [
            1,
            4,
            3
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8,
              11,
              10
            ]
          },
          "faces": {
            "west": {
              "uv": [
                10,
                5,
                11,
                6
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            0,
            3,
            3
          ],
          "to": [
            1,
            4,
            4
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8,
              11,
              11
            ]
          },
          "faces": {
            "south": {
              "uv": [
                12,
                5,
                13,
                6
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                11,
                5,
                12,
                6
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            0,
            4,
            1
          ],
          "to": [
            1,
            5,
            2
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8,
              12,
              9
            ]
          },
          "faces": {
            "west": {
              "uv": [
                9,
                4,
                10,
                5
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                7,
                2,
                8,
                3
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            0,
            4,
            2
          ],
          "to": [
            1,
            5,
            3
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8,
              12,
              10
            ]
          },
          "faces": {
            "west": {
              "uv": [
                10,
                4,
                11,
                5
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                7,
                1,
                8,
                2
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            0,
            4,
            3
          ],
          "to": [
            1,
            5,
            4
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8,
              12,
              11
            ]
          },
          "faces": {
            "south": {
              "uv": [
                12,
                4,
                13,
                5
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                11,
                4,
                12,
                5
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                7,
                0,
                8,
                1
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            3,
            0,
            1
          ],
          "to": [
            4,
            1,
            2
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              11,
              8,
              9
            ]
          },
          "faces": {
            "east": {
              "uv": [
                2,
                8,
                3,
                9
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            3,
            0,
            2
          ],
          "to": [
            4,
            1,
            3
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              11,
              8,
              10
            ]
          },
          "faces": {
            "east": {
              "uv": [
                1,
                8,
                2,
                9
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            3,
            0,
            3
          ],
          "to": [
            4,
            1,
            4
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              11,
              8,
              11
            ]
          },
          "faces": {
            "east": {
              "uv": [
                0,
                8,
                1,
                9
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                15,
                8,
                16,
                9
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            1,
            0,
            3
          ],
          "to": [
            2,
            1,
            4
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              9,
              8,
              11
            ]
          },
          "faces": {
            "south": {
              "uv": [
                13,
                8,
                14,
                9
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            2,
            0,
            3
          ],
          "to": [
            3,
            1,
            4
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              10,
              8,
              11
            ]
          },
          "faces": {
            "south": {
              "uv": [
                14,
                8,
                15,
                9
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            3,
            1,
            3
          ],
          "to": [
            4,
            2,
            4
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              11,
              8,
              11
            ]
          },
          "faces": {
            "east": {
              "uv": [
                0,
                7,
                1,
                8
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                15,
                7,
                16,
                8
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            3,
            1,
            2
          ],
          "to": [
            4,
            2,
            3
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              11,
              8,
              10
            ]
          },
          "faces": {
            "east": {
              "uv": [
                1,
                7,
                2,
                8
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            3,
            1,
            1
          ],
          "to": [
            4,
            2,
            2
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              11,
              8,
              9
            ]
          },
          "faces": {
            "east": {
              "uv": [
                2,
                7,
                3,
                8
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            1,
            1,
            3
          ],
          "to": [
            2,
            2,
            4
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              9,
              8,
              11
            ]
          },
          "faces": {
            "south": {
              "uv": [
                13,
                7,
                14,
                8
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            3,
            2,
            2
          ],
          "to": [
            4,
            3,
            3
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              11,
              8,
              10
            ]
          },
          "faces": {
            "east": {
              "uv": [
                1,
                6,
                2,
                7
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            3,
            2,
            1
          ],
          "to": [
            4,
            3,
            2
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              11,
              8,
              9
            ]
          },
          "faces": {
            "east": {
              "uv": [
                2,
                6,
                3,
                7
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            3,
            4,
            1
          ],
          "to": [
            4,
            5,
            2
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              11,
              8,
              9
            ]
          },
          "faces": {
            "east": {
              "uv": [
                2,
                4,
                3,
                5
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                4,
                2,
                5,
                3
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            3,
            4,
            3
          ],
          "to": [
            4,
            5,
            4
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              11,
              8,
              11
            ]
          },
          "faces": {
            "east": {
              "uv": [
                0,
                4,
                1,
                5
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                15,
                4,
                16,
                5
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                4,
                0,
                5,
                1
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            2,
            4,
            3
          ],
          "to": [
            3,
            5,
            4
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              10,
              8,
              11
            ]
          },
          "faces": {
            "south": {
              "uv": [
                14,
                4,
                15,
                5
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                5,
                0,
                6,
                1
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            1,
            4,
            3
          ],
          "to": [
            2,
            5,
            4
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              9,
              8,
              11
            ]
          },
          "faces": {
            "south": {
              "uv": [
                13,
                4,
                14,
                5
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                6,
                0,
                7,
                1
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            3,
            4,
            2
          ],
          "to": [
            4,
            5,
            3
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              11,
              8,
              10
            ]
          },
          "faces": {
            "east": {
              "uv": [
                1,
                4,
                2,
                5
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                4,
                1,
                5,
                2
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            2,
            4,
            1
          ],
          "to": [
            3,
            5,
            2
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              10,
              8,
              9
            ]
          },
          "faces": {
            "up": {
              "uv": [
                5,
                2,
                6,
                3
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            1,
            4,
            1
          ],
          "to": [
            2,
            5,
            2
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              9,
              8,
              9
            ]
          },
          "faces": {
            "up": {
              "uv": [
                6,
                2,
                7,
                3
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            2,
            4,
            2
          ],
          "to": [
            3,
            5,
            3
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              10,
              8,
              10
            ]
          },
          "faces": {
            "up": {
              "uv": [
                5,
                1,
                6,
                2
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            1,
            4,
            2
          ],
          "to": [
            2,
            5,
            3
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              9,
              8,
              10
            ]
          },
          "faces": {
            "up": {
              "uv": [
                6,
                1,
                7,
                2
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            2,
            1,
            3
          ],
          "to": [
            3,
            2,
            4
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              10,
              9,
              11
            ]
          },
          "faces": {
            "south": {
              "uv": [
                14,
                7,
                15,
                8
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            2,
            2,
            3
          ],
          "to": [
            3,
            3,
            4
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              10,
              10,
              11
            ]
          },
          "faces": {
            "south": {
              "uv": [
                14,
                6,
                15,
                7
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            3,
            2,
            3
          ],
          "to": [
            4,
            3,
            4
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              11,
              10,
              11
            ]
          },
          "faces": {
            "east": {
              "uv": [
                0,
                6,
                1,
                7
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                15,
                6,
                16,
                7
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            3,
            3,
            1
          ],
          "to": [
            4,
            4,
            2
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              11,
              11,
              9
            ]
          },
          "faces": {
            "east": {
              "uv": [
                2,
                5,
                3,
                6
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            1,
            3,
            3
          ],
          "to": [
            2,
            4,
            4
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              9,
              11,
              11
            ]
          },
          "faces": {
            "south": {
              "uv": [
                13,
                5,
                14,
                6
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            3,
            3,
            3
          ],
          "to": [
            4,
            4,
            4
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              11,
              11,
              11
            ]
          },
          "faces": {
            "east": {
              "uv": [
                0,
                5,
                1,
                6
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                15,
                5,
                16,
                6
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            3,
            3,
            2
          ],
          "to": [
            4,
            4,
            3
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              11,
              12,
              10
            ]
          },
          "faces": {
            "east": {
              "uv": [
                1,
                5,
                2,
                6
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            2,
            3,
            3
          ],
          "to": [
            3,
            4,
            4
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              10,
              11,
              11
            ]
          },
          "faces": {
            "south": {
              "uv": [
                14,
                5,
                15,
                6
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            0,
            -1,
            0
          ],
          "to": [
            1,
            0,
            1
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8,
              7,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                7,
                9,
                8,
                10
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            0,
            -2,
            0
          ],
          "to": [
            1,
            -1,
            1
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8,
              6,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                7,
                10,
                8,
                11
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            1,
            -3,
            0
          ],
          "to": [
            2,
            -2,
            1
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              9,
              5,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                6,
                11,
                7,
                12
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            2,
            -3,
            0
          ],
          "to": [
            3,
            -2,
            1
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              10,
              5,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                5,
                11,
                6,
                12
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            3,
            -2,
            0
          ],
          "to": [
            4,
            -1,
            1
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              11,
              6,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                4,
                10,
                5,
                11
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            3,
            -1,
            0
          ],
          "to": [
            4,
            0,
            1
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              11,
              7,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                4,
                9,
                5,
                10
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            1,
            -2,
            0
          ],
          "to": [
            2,
            -1,
            1
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              9,
              6,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                6,
                10,
                7,
                11
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            2,
            -2,
            0
          ],
          "to": [
            3,
            -1,
            1
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              10,
              6,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                5,
                10,
                6,
                11
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            2,
            -1,
            0
          ],
          "to": [
            3,
            0,
            1
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              10,
              7,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                5,
                9,
                6,
                10
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            1,
            -1,
            0
          ],
          "to": [
            2,
            0,
            1
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              9,
              7,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                6,
                9,
                7,
                10
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            0,
            2,
            3
          ],
          "to": [
            1,
            3,
            4
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8,
              10,
              11
            ]
          },
          "faces": {
            "south": {
              "uv": [
                12,
                6,
                13,
                7
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                11,
                6,
                12,
                7
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            1,
            2,
            3
          ],
          "to": [
            2,
            3,
            4
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              9,
              10,
              11
            ]
          },
          "faces": {
            "south": {
              "uv": [
                13,
                6,
                14,
                7
              ],
              "texture": "#0"
            }
          }
        }
      ],
      "gui_light": "front",
      "display": {
        "thirdperson_righthand": {
          "rotation": [
            90,
            -90,
            -180
          ],
          "translation": [
            -6.5,
            4.5,
            -3.5
          ],
          "scale": [
            1.1,
            1.1,
            1.1
          ]
        },
        "thirdperson_lefthand": {
          "rotation": [
            -90,
            -90,
            0
          ],
          "translation": [
            -6.5,
            -8.5,
            -3.5
          ],
          "scale": [
            1.1,
            1.1,
            1.1
          ]
        },
        "firstperson_righthand": {
          "rotation": [
            60,
            -90,
            90
          ],
          "translation": [
            -11,
            11.5,
            4.5
          ],
          "scale": [
            1.2,
            1.2,
            1.2
          ]
        },
        "firstperson_lefthand": {
          "rotation": [
            150,
            -90,
            -180
          ],
          "translation": [
            -11,
            4,
            -10
          ],
          "scale": [
            1.3,
            1.3,
            1.3
          ]
        },
        "ground": {
          "translation": [
            0,
            1,
            0
          ]
        },
        "gui": {
          "rotation": [
            -180,
            0,
            -180
          ],
          "translation": [
            -8.5,
            10,
            0
          ],
          "scale": [
            1.5,
            1.5,
            1.5
          ]
        },
        "fixed": {
          "translation": [
            8.5,
            10.5,
            9
          ],
          "scale": [
            1.5,
            1.5,
            1.5
          ]
        }
      }
    },
    "dungeons_gear:item/spelunker_chestplate": {
      "parent": "minecraft:item/generated",
      "textures": {
        "layer0": "dungeons_gear:item/armor/spelunker_chestplate"
      }
    },
    "dungeons_gear:item/spelunker_helmet": {
      "parent": "minecraft:item/generated",
      "textures": {
        "layer0": "dungeons_gear:item/armor/spelunker_helmet"
      }
    },
    "dungeons_gear:item/corrupted_seeds": {
      "credit": "Made with Blockbench",
      "texture_size": [
        56,
        36
      ],
      "textures": {
        "0": "dungeons_gear:item/corrupted_seeds",
        "particle": "dungeons_gear:item/corrupted_seeds"
      },
      "elements": [
        {
          "name": "pouch",
          "from": [
            6,
            0,
            6
          ],
          "to": [
            10,
            4.25,
            10
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              14,
              8,
              14
            ]
          },
          "faces": {
            "north": {
              "uv": [
                0,
                7.11111,
                4.57143,
                14.66667
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                4.57143,
                7.11111,
                9.14286,
                14.66667
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                4.57143,
                7.11111,
                9.14286,
                14.66667
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                4.57143,
                7.11111,
                9.14286,
                14.66667
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0,
                0,
                4.57143,
                7.11111
              ],
              "rotation": 180,
              "texture": "#0"
            },
            "down": {
              "uv": [
                4.57143,
                0,
                9.14286,
                7.11111
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "knot",
          "from": [
            7.35,
            4.25,
            7.35
          ],
          "to": [
            8.65,
            5.25,
            8.65
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              15.35,
              12.25,
              15.35
            ]
          },
          "faces": {
            "north": {
              "uv": [
                9.14286,
                8.44444,
                10.57143,
                10.22222
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                10.57143,
                8.44444,
                12,
                10.22222
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                9.14286,
                8.44444,
                10.57143,
                10.22222
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                10.57143,
                8.44444,
                12,
                10.22222
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                9.14286,
                4.44444,
                11.71429,
                8.44444
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                0,
                0.37143,
                0.57778
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "thingy",
          "from": [
            7.25,
            5.25,
            7.5
          ],
          "to": [
            8.75,
            6.5,
            7.5
          ],
          "rotation": {
            "angle": -22.5,
            "axis": "x",
            "origin": [
              7.75,
              5.25,
              7.5
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.85714,
                0,
                12.57143,
                2.22222
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                0,
                0,
                0.44444
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                10.85714,
                2.22222,
                12.57143,
                4.44444
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                0,
                0,
                0,
                0.44444
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0,
                0,
                0.42857,
                0
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                0,
                0.42857,
                0
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "thingy",
          "from": [
            7.25,
            5.25,
            8.5
          ],
          "to": [
            8.75,
            6.5,
            8.5
          ],
          "rotation": {
            "angle": 22.5,
            "axis": "x",
            "origin": [
              7.75,
              5.25,
              8.5
            ]
          },
          "faces": {
            "north": {
              "uv": [
                9.14286,
                0,
                10.85714,
                2.22222
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                0,
                0,
                0.44444
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                9.14286,
                2.22222,
                10.85714,
                4.44444
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                0,
                0,
                0,
                0.44444
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0,
                0,
                0.42857,
                0
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                0,
                0.42857,
                0
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "thingy",
          "from": [
            8.5,
            5.25,
            7.25
          ],
          "to": [
            8.5,
            6.5,
            8.75
          ],
          "rotation": {
            "angle": -22.5,
            "axis": "z",
            "origin": [
              8.5,
              5.25,
              7.75
            ]
          },
          "faces": {
            "north": {
              "uv": [
                0,
                0,
                0,
                0.44444
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                9.14286,
                2.22222,
                10.85714,
                4.44444
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                0,
                0,
                0,
                0.44444
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                9.14286,
                0,
                10.85714,
                2.22222
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0,
                0,
                0,
                0.66667
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                0,
                0,
                0.66667
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "thingy",
          "from": [
            7.5,
            5.25,
            7.25
          ],
          "to": [
            7.5,
            6.5,
            8.75
          ],
          "rotation": {
            "angle": 22.5,
            "axis": "z",
            "origin": [
              7.5,
              5.25,
              7.75
            ]
          },
          "faces": {
            "north": {
              "uv": [
                0,
                0,
                0,
                0.44444
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                10.85714,
                2.22222,
                12.57143,
                4.44444
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                0,
                0,
                0,
                0.44444
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                10.85714,
                0,
                12.57143,
                2.22222
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0,
                0,
                0,
                0.66667
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                0,
                0,
                0.66667
              ],
              "texture": "#0"
            }
          }
        }
      ],
      "display": {
        "thirdperson_righthand": {
          "rotation": [
            26,
            23,
            0
          ],
          "translation": [
            0,
            5,
            2.5
          ],
          "scale": [
            1.75,
            1.75,
            1.75
          ]
        },
        "thirdperson_lefthand": {
          "rotation": [
            26,
            23,
            0
          ],
          "translation": [
            0,
            5,
            2.5
          ],
          "scale": [
            1.75,
            1.75,
            1.75
          ]
        },
        "firstperson_righthand": {
          "rotation": [
            0,
            116,
            0
          ],
          "translation": [
            0,
            9.5,
            2.5
          ],
          "scale": [
            1.04,
            1.04,
            1.04
          ]
        },
        "firstperson_lefthand": {
          "rotation": [
            0,
            113,
            0
          ],
          "translation": [
            0.25,
            9.5,
            2.5
          ],
          "scale": [
            1.04,
            1.04,
            1.04
          ]
        },
        "ground": {
          "translation": [
            0,
            11,
            0
          ],
          "scale": [
            1.85,
            1.85,
            1.85
          ]
        },
        "gui": {
          "rotation": [
            23,
            154,
            0
          ],
          "translation": [
            0,
            10.25,
            0
          ],
          "scale": [
            2.14,
            2.14,
            2.14
          ]
        },
        "head": {
          "translation": [
            0,
            24.25,
            0
          ],
          "scale": [
            2.25,
            2.25,
            2.25
          ]
        },
        "fixed": {
          "translation": [
            0,
            14,
            0
          ],
          "scale": [
            2.69,
            2.69,
            2.69
          ]
        }
      }
    },
    "dungeons_gear:item/mercenary_helmet": {
      "parent": "minecraft:item/generated",
      "textures": {
        "layer0": "dungeons_gear:item/armor/mercenary_helmet"
      }
    },
    "dungeons_gear:item/mercenary_chestplate": {
      "parent": "minecraft:item/generated",
      "textures": {
        "layer0": "dungeons_gear:item/armor/mercenary_chestplate"
      }
    },
    "dungeons_gear:item/death_cap_mushroom": {
      "credit": "Made with Blockbench",
      "texture_size": [
        16,
        24
      ],
      "textures": {
        "0": "dungeons_gear:item/death_cap_mushroom",
        "particle": "dungeons_gear:item/death_cap_mushroom"
      },
      "elements": [
        {
          "name": "cap",
          "from": [
            5,
            6,
            6
          ],
          "to": [
            11,
            11,
            12
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              16,
              14,
              12
            ]
          },
          "faces": {
            "north": {
              "uv": [
                0,
                4,
                6,
                7.33333
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                6,
                4,
                12,
                7.33333
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                0,
                4,
                6,
                7.33333
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                6,
                4,
                12,
                7.33333
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0,
                0,
                6,
                4
              ],
              "rotation": 180,
              "texture": "#0"
            },
            "down": {
              "uv": [
                6,
                0,
                12,
                4
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "stem",
          "from": [
            6.75,
            2,
            7.75
          ],
          "to": [
            9.25,
            6,
            10.25
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              14.75,
              9,
              15.75
            ]
          },
          "faces": {
            "north": {
              "uv": [
                0,
                7.33333,
                3,
                10.66667
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                3,
                7.33333,
                6,
                10.66667
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                0,
                7.33333,
                3,
                10.66667
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                3,
                7.33333,
                6,
                10.66667
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                8,
                1.33333,
                11,
                3.33333
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                3,
                10.66667,
                6,
                12.66667
              ],
              "texture": "#0"
            }
          }
        }
      ],
      "display": {
        "thirdperson_righthand": {
          "rotation": [
            0,
            34,
            0
          ],
          "translation": [
            -0.75,
            1.5,
            0
          ]
        },
        "thirdperson_lefthand": {
          "rotation": [
            0,
            34,
            0
          ],
          "translation": [
            -0.75,
            1.5,
            0
          ]
        },
        "firstperson_righthand": {
          "rotation": [
            0,
            96,
            0
          ],
          "translation": [
            2,
            3.5,
            0
          ]
        },
        "firstperson_lefthand": {
          "rotation": [
            0,
            95,
            0
          ],
          "translation": [
            2,
            3.5,
            0
          ]
        },
        "ground": {
          "translation": [
            0.25,
            0,
            -0.5
          ]
        },
        "gui": {
          "rotation": [
            20,
            -52,
            0
          ],
          "translation": [
            1.25,
            1.75,
            0
          ],
          "scale": [
            1.46,
            1.46,
            1.46
          ]
        },
        "head": {
          "rotation": [
            0,
            0,
            -13
          ],
          "translation": [
            3.75,
            11.5,
            -0.75
          ],
          "scale": [
            1.4,
            1.4,
            1.4
          ]
        },
        "fixed": {
          "translation": [
            0,
            2.5,
            -1
          ],
          "scale": [
            1.8,
            1.8,
            1.8
          ]
        }
      }
    },
    "dungeons_gear:item/archers_helmet": {
      "parent": "minecraft:item/generated",
      "textures": {
        "layer0": "dungeons_gear:item/armor/archers_helmet"
      }
    },
    "dungeons_gear:item/archers_chestplate": {
      "parent": "minecraft:item/generated",
      "textures": {
        "layer0": "dungeons_gear:item/armor/archers_chestplate"
      }
    },
    "dungeons_gear:item/ember_robes_helmet": {
      "parent": "minecraft:item/generated",
      "textures": {
        "layer0": "dungeons_gear:item/armor/ember_robes_helmet"
      }
    },
    "dungeons_gear:item/ember_robes_chestplate": {
      "parent": "minecraft:item/generated",
      "textures": {
        "layer0": "dungeons_gear:item/armor/ember_robes_chestplate"
      }
    },
    "dungeons_gear:item/battlestaff_of_terror": {
      "credit": "Made with Blockbench",
      "parent": "item/handheld",
      "textures": {
        "layer0": "dungeons_gear:item/battlestaff_of_terror"
      },
      "gui_light": "front",
      "display": {
        "thirdperson_righthand": {
          "rotation": [
            0,
            90,
            45
          ],
          "translation": [
            0,
            -2,
            1
          ],
          "scale": [
            2,
            2,
            1
          ]
        },
        "thirdperson_lefthand": {
          "rotation": [
            0,
            -90,
            -45
          ],
          "translation": [
            0,
            -2,
            1
          ],
          "scale": [
            2,
            2,
            1
          ]
        },
        "firstperson_righthand": {
          "rotation": [
            0,
            90,
            45
          ],
          "scale": [
            2,
            2,
            1
          ]
        },
        "firstperson_lefthand": {
          "rotation": [
            0,
            -90,
            -45
          ],
          "scale": [
            2,
            2,
            1
          ]
        },
        "gui": {
          "scale": [
            1.33,
            1.33,
            1.33
          ]
        },
        "fixed": {
          "scale": [
            1.33,
            1.33,
            1.33
          ]
        }
      }
    },
    "dungeons_gear:item/anchor": {
      "credit": "Made with Blockbench",
      "parent": "item/handheld",
      "textures": {
        "layer0": "dungeons_gear:item/anchor"
      },
      "gui_light": "front",
      "display": {
        "thirdperson_righthand": {
          "rotation": [
            0,
            -90,
            45
          ],
          "translation": [
            0,
            7,
            1.5
          ],
          "scale": [
            2,
            2,
            1
          ]
        },
        "thirdperson_lefthand": {
          "rotation": [
            0,
            90,
            -45
          ],
          "translation": [
            0,
            7,
            1.5
          ],
          "scale": [
            2,
            2,
            1
          ]
        },
        "firstperson_righthand": {
          "rotation": [
            0,
            -90,
            45
          ],
          "translation": [
            0,
            1,
            0
          ],
          "scale": [
            2,
            2,
            1
          ]
        },
        "firstperson_lefthand": {
          "rotation": [
            0,
            90,
            -45
          ],
          "translation": [
            0,
            1,
            0
          ],
          "scale": [
            2,
            2,
            1
          ]
        },
        "gui": {
          "scale": [
            1.5,
            1.5,
            1.5
          ]
        },
        "fixed": {
          "scale": [
            1.5,
            1.5,
            1.5
          ]
        }
      }
    },
    "dungeons_gear:item/shadow_walker_chestplate": {
      "parent": "minecraft:item/generated",
      "textures": {
        "layer0": "dungeons_gear:item/armor/shadow_walker_chestplate"
      }
    },
    "dungeons_gear:item/shadow_walker_helmet": {
      "parent": "minecraft:item/generated",
      "textures": {
        "layer0": "dungeons_gear:item/armor/shadow_walker_helmet"
      }
    },
    "dungeons_gear:item/shortbow": {
      "credit": "Made with Blockbench",
      "parent": "item/generated",
      "textures": {
        "layer0": "dungeons_gear:item/shortbow"
      },
      "gui_light": "front",
      "overrides": [
        {
          "predicate": {
            "pulling": 1
          },
          "model": "dungeons_gear:item/shortbow_pulling_0"
        },
        {
          "predicate": {
            "pulling": 1,
            "pull": 0.65
          },
          "model": "dungeons_gear:item/shortbow_pulling_1"
        },
        {
          "predicate": {
            "pulling": 1,
            "pull": 0.9
          },
          "model": "dungeons_gear:item/shortbow_pulling_2"
        }
      ],
      "display": {
        "thirdperson_righthand": {
          "rotation": [
            -80,
            260,
            -40
          ],
          "translation": [
            -1,
            -2,
            2.5
          ],
          "scale": [
            2,
            2,
            1
          ]
        },
        "thirdperson_lefthand": {
          "rotation": [
            -80,
            -280,
            40
          ],
          "translation": [
            -1,
            -2,
            2.5
          ],
          "scale": [
            2,
            2,
            1
          ]
        },
        "firstperson_righthand": {
          "rotation": [
            0,
            -90,
            25
          ],
          "translation": [
            1.13,
            3.2,
            1.13
          ],
          "scale": [
            2,
            2,
            1
          ]
        },
        "firstperson_lefthand": {
          "rotation": [
            0,
            90,
            -25
          ],
          "translation": [
            1.13,
            3.2,
            1.13
          ],
          "scale": [
            2,
            2,
            1
          ]
        },
        "gui": {
          "scale": [
            1.75,
            1.75,
            1.75
          ]
        },
        "fixed": {
          "scale": [
            1.75,
            1.75,
            1.75
          ]
        }
      }
    },
    "dungeons_gear:item/ghost_cloak": {
      "credit": "Made with Blockbench",
      "texture_size": [
        48,
        48
      ],
      "textures": {
        "0": "dungeons_gear:item/ghost_cloak",
        "particle": "dungeons_gear:item/ghost_cloak"
      },
      "elements": [
        {
          "name": "cloak",
          "from": [
            5,
            0,
            6.5
          ],
          "to": [
            11,
            10,
            6.5
          ],
          "rotation": {
            "angle": 22.5,
            "axis": "x",
            "origin": [
              8,
              0,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                1,
                6.33333,
                5,
                13
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                6.33333,
                1,
                13
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                7,
                6.33333,
                11,
                13
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                5,
                6.33333,
                6,
                13
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                1,
                5.33333,
                5,
                6.33333
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                5,
                5.33333,
                9,
                6.33333
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "cloak",
          "from": [
            5,
            0,
            6.5
          ],
          "to": [
            5,
            10,
            8
          ],
          "rotation": {
            "angle": 22.5,
            "axis": "x",
            "origin": [
              8,
              0,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                1,
                6.33333,
                5,
                13
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                11,
                6.33333,
                12,
                13
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                7,
                6.33333,
                11,
                13
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                5,
                6.33333,
                6,
                13
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                1,
                5.33333,
                5,
                6.33333
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                5,
                5.33333,
                9,
                6.33333
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "cloak",
          "from": [
            11,
            0,
            6.5
          ],
          "to": [
            11,
            10,
            8
          ],
          "rotation": {
            "angle": 22.5,
            "axis": "x",
            "origin": [
              8,
              0,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                1,
                6.33333,
                5,
                13
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                6.33333,
                1,
                13
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                7,
                6.33333,
                11,
                13
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                6,
                6.33333,
                7,
                13
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                1,
                5.33333,
                5,
                6.33333
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                5,
                5.33333,
                9,
                6.33333
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "cloak",
          "from": [
            5,
            10,
            6.5
          ],
          "to": [
            11,
            10,
            8
          ],
          "rotation": {
            "angle": 22.5,
            "axis": "x",
            "origin": [
              8,
              0,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                1,
                6.33333,
                5,
                13
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                6.33333,
                1,
                13
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                7,
                6.33333,
                11,
                13
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                5,
                6.33333,
                6,
                13
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                1,
                5.33333,
                5,
                6.33333
              ],
              "rotation": 180,
              "texture": "#0"
            },
            "down": {
              "uv": [
                5,
                5.33333,
                9,
                6.33333
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "hood",
          "from": [
            6,
            9.35,
            10.9
          ],
          "to": [
            10,
            13.35,
            10.9
          ],
          "faces": {
            "north": {
              "uv": [
                8,
                2.66667,
                10.66667,
                5.33333
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                5.33333,
                2.66667,
                8,
                5.33333
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                8,
                0,
                10.66667,
                2.66667
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                0,
                2.66667,
                2.66667,
                5.33333
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                2.66667,
                0,
                5.33333,
                2.66667
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                5.33333,
                0,
                8,
                2.66667
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "hood",
          "from": [
            6,
            9.35,
            10.9
          ],
          "to": [
            6,
            13.35,
            14.9
          ],
          "faces": {
            "north": {
              "uv": [
                8,
                2.66667,
                10.66667,
                5.33333
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                8,
                0,
                10.66667,
                2.66667
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                2.66667,
                2.66667,
                5.33333,
                5.33333
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                0,
                2.66667,
                2.66667,
                5.33333
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                2.66667,
                0,
                5.33333,
                2.66667
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                5.33333,
                0,
                8,
                2.66667
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "hood",
          "from": [
            10,
            9.35,
            10.9
          ],
          "to": [
            10,
            13.35,
            14.9
          ],
          "faces": {
            "north": {
              "uv": [
                8,
                2.66667,
                10.66667,
                5.33333
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                5.33333,
                2.66667,
                8,
                5.33333
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                2.66667,
                2.66667,
                5.33333,
                5.33333
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                8,
                0,
                10.66667,
                2.66667
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                2.66667,
                0,
                5.33333,
                2.66667
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                5.33333,
                0,
                8,
                2.66667
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "hood",
          "from": [
            6,
            9.35,
            14.9
          ],
          "to": [
            10,
            13.35,
            14.9
          ],
          "faces": {
            "north": {
              "uv": [
                0,
                0,
                2.66667,
                2.66667
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                5.33333,
                2.66667,
                8,
                5.33333
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                2.66667,
                2.66667,
                5.33333,
                5.33333
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                0,
                2.66667,
                2.66667,
                5.33333
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                2.66667,
                0,
                5.33333,
                2.66667
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                5.33333,
                0,
                8,
                2.66667
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "hood",
          "from": [
            6,
            13.35,
            10.9
          ],
          "to": [
            10,
            13.35,
            14.9
          ],
          "faces": {
            "north": {
              "uv": [
                8,
                2.66667,
                10.66667,
                5.33333
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                5.33333,
                2.66667,
                8,
                5.33333
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                2.66667,
                2.66667,
                5.33333,
                5.33333
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                0,
                2.66667,
                2.66667,
                5.33333
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                2.66667,
                0,
                5.33333,
                2.66667
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                5.33333,
                0,
                8,
                2.66667
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "pointy",
          "from": [
            6.05,
            10.85,
            9.25
          ],
          "to": [
            9.95,
            13.35,
            10.9
          ],
          "rotation": {
            "angle": -22.5,
            "axis": "x",
            "origin": [
              8,
              13.35,
              10.9
            ]
          },
          "faces": {
            "north": {
              "uv": [
                1,
                14,
                3.33333,
                15.66667
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                14,
                1,
                15.66667
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                12.66667,
                1.66667,
                15.33333,
                4.33333
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                3.66667,
                14,
                4.66667,
                15.66667
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                1,
                13,
                3.66667,
                14
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                3,
                4.66667,
                4.33333,
                5.66667
              ],
              "texture": "#0"
            }
          }
        }
      ],
      "display": {
        "thirdperson_righthand": {
          "rotation": [
            24,
            -30,
            0
          ],
          "translation": [
            2.5,
            -0.25,
            -3.5
          ],
          "scale": [
            1.3,
            1.3,
            1.3
          ]
        },
        "thirdperson_lefthand": {
          "rotation": [
            24,
            -30,
            0
          ],
          "translation": [
            2.5,
            -0.25,
            -3.5
          ],
          "scale": [
            1.3,
            1.3,
            1.3
          ]
        },
        "firstperson_righthand": {
          "rotation": [
            0,
            -180,
            0
          ],
          "translation": [
            6,
            1.5,
            0.75
          ]
        },
        "firstperson_lefthand": {
          "rotation": [
            0,
            -180,
            0
          ],
          "translation": [
            6,
            1.5,
            0.75
          ]
        },
        "ground": {
          "rotation": [
            66.5,
            0,
            0
          ],
          "translation": [
            0,
            1,
            0
          ],
          "scale": [
            1.2,
            1.2,
            1.2
          ]
        },
        "gui": {
          "rotation": [
            13,
            143,
            4
          ],
          "translation": [
            -1.75,
            0.75,
            0
          ],
          "scale": [
            1.03,
            1.03,
            1.03
          ]
        },
        "head": {
          "rotation": [
            0,
            -180,
            0
          ],
          "translation": [
            0,
            -12,
            17.5
          ],
          "scale": [
            3.56,
            3.56,
            3.56
          ]
        },
        "fixed": {
          "rotation": [
            -24,
            0,
            0
          ],
          "translation": [
            0,
            0.5,
            -3
          ],
          "scale": [
            1.34,
            1.34,
            1.34
          ]
        }
      }
    },
    "dungeons_gear:item/hunters_promise": {
      "credit": "Made with Blockbench",
      "parent": "item/generated",
      "textures": {
        "layer0": "dungeons_gear:item/hunters_promise"
      },
      "gui_light": "front",
      "overrides": [
        {
          "predicate": {
            "pulling": 1
          },
          "model": "dungeons_gear:item/hunters_promise_pulling_0"
        },
        {
          "predicate": {
            "pulling": 1,
            "pull": 0.65
          },
          "model": "dungeons_gear:item/hunters_promise_pulling_1"
        },
        {
          "predicate": {
            "pulling": 1,
            "pull": 0.9
          },
          "model": "dungeons_gear:item/hunters_promise_pulling_2"
        }
      ],
      "display": {
        "thirdperson_righthand": {
          "rotation": [
            -80,
            260,
            -40
          ],
          "translation": [
            -1,
            -2,
            2.5
          ],
          "scale": [
            2,
            2,
            1
          ]
        },
        "thirdperson_lefthand": {
          "rotation": [
            -80,
            -280,
            40
          ],
          "translation": [
            -1,
            -2,
            2.5
          ],
          "scale": [
            2,
            2,
            1
          ]
        },
        "firstperson_righthand": {
          "rotation": [
            0,
            -90,
            25
          ],
          "translation": [
            1.13,
            3.2,
            1.13
          ],
          "scale": [
            2,
            2,
            1
          ]
        },
        "firstperson_lefthand": {
          "rotation": [
            0,
            90,
            -25
          ],
          "translation": [
            1.13,
            3.2,
            1.13
          ],
          "scale": [
            2,
            2,
            1
          ]
        },
        "gui": {
          "scale": [
            1.75,
            1.75,
            1.75
          ]
        },
        "fixed": {
          "scale": [
            1.75,
            1.75,
            1.75
          ]
        }
      }
    },
    "dungeons_gear:item/hunters_chestplate": {
      "parent": "minecraft:item/generated",
      "textures": {
        "layer0": "dungeons_gear:item/armor/hunters_chestplate"
      }
    },
    "dungeons_gear:item/totem_of_regeneration": {
      "credit": "Made with Blockbench",
      "texture_size": [
        32,
        48
      ],
      "textures": {
        "0": "dungeons_gear:item/totem_of_regeneration",
        "particle": "dungeons_gear:item/totem_of_regeneration"
      },
      "elements": [
        {
          "name": "crown",
          "from": [
            6.5,
            7.5,
            6
          ],
          "to": [
            9.5,
            9.5,
            6
          ],
          "faces": {
            "north": {
              "uv": [
                3,
                0,
                6,
                1.33333
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                3,
                3,
                4.66667
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                3,
                6.33333,
                6,
                7.66667
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                7,
                3,
                10,
                4.66667
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0.5,
                3,
                1,
                3.33333
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                2.66667,
                0.5,
                3
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "crown",
          "from": [
            6.5,
            7.5,
            9
          ],
          "to": [
            9.5,
            9.5,
            9
          ],
          "faces": {
            "north": {
              "uv": [
                9,
                6.33333,
                12,
                7.66667
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                3,
                3,
                4.66667
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                9,
                0,
                12,
                1.33333
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                7,
                3,
                10,
                4.66667
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0.5,
                3,
                1,
                3.33333
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                2.66667,
                0.5,
                3
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "crown",
          "from": [
            9.5,
            7.5,
            6
          ],
          "to": [
            9.5,
            9.5,
            9
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              9.5,
              6.5,
              9
            ]
          },
          "faces": {
            "north": {
              "uv": [
                7.5,
                3,
                10.5,
                4.66667
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                6.33333,
                3,
                7.66667
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                0,
                3,
                3,
                4.66667
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                0,
                0,
                3,
                1.33333
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0.5,
                3,
                1,
                3.33333
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                2.66667,
                0.5,
                3
              ],
              "rotation": 270,
              "texture": "#0"
            }
          }
        },
        {
          "name": "crown",
          "from": [
            6.5,
            7.5,
            6
          ],
          "to": [
            6.5,
            9.5,
            9
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              9.5,
              6.5,
              9
            ]
          },
          "faces": {
            "north": {
              "uv": [
                7.5,
                3,
                10.5,
                4.66667
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                6,
                6.33333,
                9,
                7.66667
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                0,
                3,
                3,
                4.66667
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                6,
                0,
                9,
                1.33333
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0.5,
                3,
                1,
                3.33333
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                2.66667,
                0.5,
                3
              ],
              "rotation": 270,
              "texture": "#0"
            }
          }
        },
        {
          "name": "head",
          "from": [
            6.5,
            5,
            6
          ],
          "to": [
            9.5,
            7.5,
            9
          ],
          "faces": {
            "north": {
              "uv": [
                3,
                1.33333,
                6,
                3
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                1.33333,
                3,
                3
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                9,
                1.33333,
                12,
                3
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                6,
                1.33333,
                9,
                3
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                1,
                2.66667,
                1.5,
                3
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                1,
                2.66667,
                1.5,
                3
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "chest",
          "from": [
            6,
            2.5,
            6
          ],
          "to": [
            10,
            5,
            9
          ],
          "faces": {
            "north": {
              "uv": [
                3,
                3,
                7,
                4.66667
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                3,
                3,
                4.66667
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                10,
                3,
                14,
                4.66667
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                7,
                3,
                10,
                4.66667
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                1,
                2.66667,
                1.5,
                3
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                1,
                2.66667,
                1.5,
                3
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "twigs",
          "from": [
            6.5,
            0,
            6
          ],
          "to": [
            9.5,
            2.5,
            6
          ],
          "faces": {
            "north": {
              "uv": [
                3,
                4.66667,
                6,
                6.33333
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                4.33333,
                3,
                6
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                3,
                9.33333,
                6,
                11
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                7,
                3,
                10,
                4.66667
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0.5,
                3,
                1,
                3.33333
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                2.66667,
                0.5,
                3
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "twigs",
          "from": [
            6.5,
            0,
            9
          ],
          "to": [
            9.5,
            2.5,
            9
          ],
          "faces": {
            "north": {
              "uv": [
                9,
                9.33333,
                12,
                11
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                4.33333,
                3,
                6
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                9,
                4.66667,
                12,
                6.33333
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                7,
                3,
                10,
                4.66667
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0.5,
                3,
                1,
                3.33333
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                2.66667,
                0.5,
                3
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "twigs",
          "from": [
            6.5,
            0,
            6
          ],
          "to": [
            6.5,
            2.5,
            9
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              9.5,
              6.5,
              9
            ]
          },
          "faces": {
            "north": {
              "uv": [
                7.5,
                3,
                10.5,
                4.66667
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                6,
                9.33333,
                9,
                11
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                0,
                3,
                3,
                4.66667
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                6,
                4.66667,
                9,
                6.33333
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0.5,
                3,
                1,
                3.33333
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                2.66667,
                0.5,
                3
              ],
              "rotation": 270,
              "texture": "#0"
            }
          }
        },
        {
          "name": "twigs",
          "from": [
            9.5,
            0,
            6
          ],
          "to": [
            9.5,
            2.5,
            9
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              9.5,
              6.5,
              9
            ]
          },
          "faces": {
            "north": {
              "uv": [
                7.5,
                3,
                10.5,
                4.66667
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                4.66667,
                3,
                6.33333
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                0,
                3,
                3,
                4.66667
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                0,
                9.33333,
                3,
                11
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0.5,
                3,
                1,
                3.33333
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                2.66667,
                0.5,
                3
              ],
              "rotation": 270,
              "texture": "#0"
            }
          }
        }
      ],
      "display": {
        "thirdperson_righthand": {
          "rotation": [
            0,
            135,
            0
          ],
          "translation": [
            -0.5,
            3,
            0
          ],
          "scale": [
            1.1,
            1.1,
            1.1
          ]
        },
        "thirdperson_lefthand": {
          "rotation": [
            0,
            135,
            0
          ],
          "translation": [
            -0.5,
            3,
            0
          ],
          "scale": [
            1.1,
            1.1,
            1.1
          ]
        },
        "firstperson_righthand": {
          "rotation": [
            0,
            118,
            0
          ],
          "translation": [
            1.5,
            6.25,
            2
          ]
        },
        "firstperson_lefthand": {
          "rotation": [
            0,
            118,
            0
          ],
          "translation": [
            1.5,
            6.25,
            2
          ]
        },
        "ground": {
          "translation": [
            -0.25,
            4.5,
            0.5
          ],
          "scale": [
            1.5,
            1.5,
            1.5
          ]
        },
        "gui": {
          "rotation": [
            11,
            149,
            0
          ],
          "translation": [
            0.5,
            5,
            0
          ],
          "scale": [
            1.56,
            1.56,
            1.56
          ]
        },
        "head": {
          "translation": [
            0,
            17.25,
            0
          ],
          "scale": [
            2,
            2,
            2
          ]
        },
        "fixed": {
          "translation": [
            0,
            6.25,
            0
          ],
          "scale": [
            1.93,
            1.93,
            1.93
          ]
        }
      }
    },
    "dungeons_gear:item/fox_chestplate": {
      "parent": "minecraft:item/generated",
      "textures": {
        "layer0": "dungeons_gear:item/armor/fox_chestplate"
      }
    },
    "dungeons_gear:item/fox_helmet": {
      "parent": "minecraft:item/generated",
      "textures": {
        "layer0": "dungeons_gear:item/armor/fox_helmet"
      }
    },
    "dungeons_gear:item/grim_chestplate": {
      "parent": "minecraft:item/generated",
      "textures": {
        "layer0": "dungeons_gear:item/armor/grim_chestplate"
      }
    },
    "dungeons_gear:item/grim_helmet": {
      "parent": "minecraft:item/generated",
      "textures": {
        "layer0": "dungeons_gear:item/armor/grim_helmet"
      }
    },
    "dungeons_gear:item/tasty_bone": {
      "credit": "Made with Blockbench",
      "texture_size": [
        32,
        16
      ],
      "textures": {
        "0": "dungeons_gear:item/tasty_bone",
        "particle": "dungeons_gear:item/tasty_bone"
      },
      "elements": [
        {
          "name": "ham",
          "from": [
            5.5,
            0,
            5.5
          ],
          "to": [
            10.5,
            10,
            10.5
          ],
          "rotation": {
            "angle": 0,
            "axis": "z",
            "origin": [
              5.5,
              0,
              8.5
            ]
          },
          "faces": {
            "north": {
              "uv": [
                0,
                0,
                2.5,
                10
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                2.5,
                0,
                5,
                10
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                0,
                0,
                2.5,
                10
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                2.5,
                0,
                5,
                10
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                5,
                0,
                7.5,
                5
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                5,
                5,
                7.5,
                10
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "bone",
          "from": [
            -0.8,
            7.85,
            7.5
          ],
          "to": [
            1.2,
            8.85,
            8.5
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              5.5,
              0,
              8.5
            ]
          },
          "faces": {
            "north": {
              "uv": [
                7.5,
                6,
                8.5,
                7
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                7.5,
                6,
                8,
                7
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                7.5,
                5,
                8.5,
                6
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                8,
                6,
                8.5,
                7
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                7.5,
                5,
                8.5,
                6
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                7.5,
                5,
                8.5,
                6
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "bone",
          "from": [
            -1.8,
            8.85,
            7.5
          ],
          "to": [
            1.2,
            9.85,
            8.5
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              5.5,
              0,
              8.5
            ]
          },
          "faces": {
            "north": {
              "uv": [
                7.5,
                5,
                9,
                6
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                8.5,
                5,
                9,
                6
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                7.5,
                5,
                9,
                6
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                8.5,
                5,
                9,
                6
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                7.5,
                5,
                9,
                6
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                7.5,
                5,
                9,
                6
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "bone",
          "from": [
            -2.8,
            9.85,
            7.5
          ],
          "to": [
            0.2,
            10.85,
            8.5
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              5.5,
              0,
              8.5
            ]
          },
          "faces": {
            "north": {
              "uv": [
                8,
                4,
                9.5,
                5
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                8,
                4,
                8.5,
                5
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                8,
                4,
                9.5,
                5
              ],
              "rotation": 180,
              "texture": "#0"
            },
            "west": {
              "uv": [
                9,
                4,
                9.5,
                5
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                8,
                4,
                9.5,
                5
              ],
              "rotation": 180,
              "texture": "#0"
            },
            "down": {
              "uv": [
                8,
                4,
                9.5,
                5
              ],
              "rotation": 180,
              "texture": "#0"
            }
          }
        },
        {
          "name": "bone",
          "from": [
            -5.8,
            10.85,
            7.5
          ],
          "to": [
            -0.8,
            11.85,
            8.5
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              5.5,
              0,
              8.5
            ]
          },
          "faces": {
            "north": {
              "uv": [
                8.5,
                3,
                11,
                4
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                8.5,
                3,
                9,
                4
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                8.5,
                3,
                11,
                4
              ],
              "rotation": 180,
              "texture": "#0"
            },
            "west": {
              "uv": [
                10,
                3,
                10.5,
                4
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                8.5,
                3,
                11,
                4
              ],
              "rotation": 180,
              "texture": "#0"
            },
            "down": {
              "uv": [
                8.5,
                3,
                11,
                4
              ],
              "rotation": 180,
              "texture": "#0"
            }
          }
        },
        {
          "name": "bone",
          "from": [
            -5.8,
            11.85,
            7.5
          ],
          "to": [
            -1.8,
            12.85,
            8.5
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              5.5,
              0,
              8.5
            ]
          },
          "faces": {
            "north": {
              "uv": [
                9,
                2,
                11,
                3
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                9,
                2,
                9.5,
                3
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                9,
                2,
                11,
                3
              ],
              "rotation": 180,
              "texture": "#0"
            },
            "west": {
              "uv": [
                10.5,
                2,
                11,
                3
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                9,
                2,
                11,
                3
              ],
              "rotation": 180,
              "texture": "#0"
            },
            "down": {
              "uv": [
                9,
                2,
                11,
                3
              ],
              "rotation": 180,
              "texture": "#0"
            }
          }
        },
        {
          "name": "bone",
          "from": [
            -3.8,
            12.85,
            7.5
          ],
          "to": [
            -1.8,
            14.85,
            8.5
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              5.5,
              0,
              8.5
            ]
          },
          "faces": {
            "north": {
              "uv": [
                9,
                0,
                10,
                2
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                9,
                0,
                9.5,
                2
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                9,
                0,
                10,
                2
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "west": {
              "uv": [
                9.5,
                0,
                10,
                2
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                9,
                0,
                10,
                1
              ],
              "rotation": 180,
              "texture": "#0"
            },
            "down": {
              "uv": [
                9,
                2,
                11,
                3
              ],
              "rotation": 180,
              "texture": "#0"
            }
          }
        }
      ],
      "display": {
        "thirdperson_righthand": {
          "rotation": [
            38,
            83,
            140
          ],
          "translation": [
            0,
            2.25,
            1.5
          ]
        },
        "thirdperson_lefthand": {
          "rotation": [
            38,
            83,
            140
          ],
          "translation": [
            0,
            2.25,
            1.5
          ]
        },
        "firstperson_righthand": {
          "rotation": [
            -160,
            85,
            -35
          ],
          "translation": [
            2.75,
            1.75,
            -0.25
          ],
          "scale": [
            0.8,
            0.8,
            0.8
          ]
        },
        "firstperson_lefthand": {
          "rotation": [
            -160,
            85,
            -35
          ],
          "translation": [
            2.75,
            1.75,
            -0.25
          ],
          "scale": [
            0.8,
            0.8,
            0.8
          ]
        },
        "ground": {
          "rotation": [
            90,
            0,
            0
          ],
          "translation": [
            0,
            -2.25,
            0
          ],
          "scale": [
            0.93,
            0.93,
            0.93
          ]
        },
        "gui": {
          "rotation": [
            -4,
            140,
            47
          ],
          "translation": [
            0.5,
            0,
            0
          ]
        },
        "head": {
          "rotation": [
            0,
            0,
            90
          ],
          "translation": [
            0,
            -3.25,
            -8
          ]
        },
        "fixed": {
          "rotation": [
            0,
            0,
            -180
          ],
          "translation": [
            0,
            0.5,
            0
          ],
          "scale": [
            1.12,
            1.12,
            1.12
          ]
        }
      }
    },
    "dungeons_gear:item/cave_crawler_helmet": {
      "parent": "minecraft:item/generated",
      "textures": {
        "layer0": "dungeons_gear:item/armor/cave_crawler_helmet"
      }
    },
    "dungeons_gear:item/cave_crawler_chestplate": {
      "parent": "minecraft:item/generated",
      "textures": {
        "layer0": "dungeons_gear:item/armor/cave_crawler_chestplate"
      }
    },
    "dungeons_gear:item/vine_whip": {
      "credit": "Made with Blockbench",
      "parent": "item/handheld",
      "textures": {
        "layer0": "dungeons_gear:item/vine_whip"
      },
      "gui_light": "front",
      "display": {
        "thirdperson_righthand": {
          "rotation": [
            0,
            90,
            45
          ],
          "translation": [
            0,
            3,
            0
          ],
          "scale": [
            2,
            2,
            1
          ]
        },
        "thirdperson_lefthand": {
          "rotation": [
            0,
            -90,
            -45
          ],
          "translation": [
            0,
            3,
            0
          ],
          "scale": [
            2,
            2,
            1
          ]
        },
        "firstperson_righthand": {
          "rotation": [
            0,
            90,
            45
          ],
          "translation": [
            0,
            4,
            0
          ],
          "scale": [
            2,
            2,
            1
          ]
        },
        "firstperson_lefthand": {
          "rotation": [
            0,
            -90,
            -45
          ],
          "translation": [
            0,
            4,
            0
          ],
          "scale": [
            2,
            2,
            1
          ]
        },
        "gui": {
          "scale": [
            1.5,
            1.5,
            1.5
          ]
        },
        "fixed": {
          "scale": [
            1.5,
            1.5,
            1.5
          ]
        }
      }
    },
    "dungeons_gear:item/enchanted_grass": {
      "credit": "Made with Blockbench",
      "texture_size": [
        32,
        16
      ],
      "textures": {
        "0": "dungeons_gear:item/enchanted_grass",
        "particle": "dungeons_gear:item/enchanted_grass"
      },
      "elements": [
        {
          "name": "grass",
          "from": [
            4,
            0,
            7
          ],
          "to": [
            11,
            7,
            7
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              7.5,
              0,
              7
            ]
          },
          "faces": {
            "north": {
              "uv": [
                0,
                0,
                7,
                14
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                0,
                0,
                7
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                7,
                0,
                14,
                14
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                0,
                0,
                0,
                7
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0,
                0,
                3.5,
                0
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                0,
                3.5,
                0
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "grass",
          "from": [
            7.5,
            0,
            3.5
          ],
          "to": [
            7.5,
            7,
            10.5
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              7.5,
              0,
              7
            ]
          },
          "faces": {
            "north": {
              "uv": [
                0,
                0,
                0,
                7
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                7,
                0,
                14,
                14
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                0,
                0,
                0,
                7
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                0,
                0,
                7,
                14
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0,
                0,
                3.5,
                0
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                0,
                3.5,
                0
              ],
              "rotation": 270,
              "texture": "#0"
            }
          }
        }
      ],
      "display": {
        "thirdperson_righthand": {
          "rotation": [
            0,
            42.5,
            0
          ],
          "translation": [
            1.5,
            8,
            1
          ],
          "scale": [
            1.3,
            1.3,
            1.3
          ]
        },
        "thirdperson_lefthand": {
          "rotation": [
            0,
            42.5,
            0
          ],
          "translation": [
            0.5,
            8,
            2
          ],
          "scale": [
            1.3,
            1.3,
            1.3
          ]
        },
        "firstperson_righthand": {
          "rotation": [
            -3,
            0,
            18
          ],
          "translation": [
            2,
            7.5,
            0.5
          ],
          "scale": [
            1.05,
            1.05,
            1.05
          ]
        },
        "firstperson_lefthand": {
          "rotation": [
            -3,
            0,
            18
          ],
          "translation": [
            2,
            7.5,
            0.5
          ],
          "scale": [
            1.05,
            1.05,
            1.05
          ]
        },
        "ground": {
          "translation": [
            0.25,
            6,
            1.5
          ],
          "scale": [
            1.4,
            1.4,
            1.4
          ]
        },
        "gui": {
          "rotation": [
            11,
            139,
            21
          ],
          "translation": [
            2.75,
            8.5,
            0
          ],
          "scale": [
            1.97,
            1.97,
            1.97
          ]
        },
        "head": {
          "rotation": [
            0,
            47,
            0
          ],
          "translation": [
            2,
            18.75,
            0
          ],
          "scale": [
            1.9,
            1.9,
            1.9
          ]
        },
        "fixed": {
          "translation": [
            1,
            10.25,
            0
          ],
          "scale": [
            2.25,
            2.25,
            2.25
          ]
        }
      }
    },
    "dungeons_gear:item/satchel_of_snacks": {
      "credit": "Made with Blockbench",
      "texture_size": [
        32,
        32
      ],
      "textures": {
        "0": "dungeons_gear:item/satchel_of_snacks",
        "particle": "dungeons_gear:item/satchel_of_snacks"
      },
      "elements": [
        {
          "name": "basket",
          "from": [
            3,
            0,
            3
          ],
          "to": [
            13,
            9,
            13
          ],
          "faces": {
            "north": {
              "uv": [
                0,
                5,
                5,
                9.5
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                5,
                5,
                9.5
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                0,
                5,
                5,
                9.5
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                0,
                5,
                5,
                9.5
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0,
                0,
                5,
                5
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                5,
                0,
                10,
                5
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "handle",
          "from": [
            3,
            9,
            3
          ],
          "to": [
            3,
            14,
            13
          ],
          "faces": {
            "north": {
              "uv": [
                11,
                0,
                16,
                4.5
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                5,
                5,
                10,
                7.5
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                11,
                0,
                16,
                4.5
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                5,
                5,
                10,
                7.5
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                11,
                0,
                16,
                5
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                11,
                0,
                16,
                5
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "handle",
          "from": [
            13,
            9,
            3
          ],
          "to": [
            13,
            14,
            13
          ],
          "faces": {
            "north": {
              "uv": [
                11,
                0,
                16,
                4.5
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                5,
                5,
                10,
                7.5
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                11,
                0,
                16,
                4.5
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                5,
                5,
                10,
                7.5
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                11,
                0,
                16,
                5
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                11,
                0,
                16,
                5
              ],
              "texture": "#0"
            }
          }
        }
      ],
      "display": {
        "thirdperson_righthand": {
          "rotation": [
            0,
            90,
            37
          ],
          "translation": [
            0,
            -1.75,
            -3.5
          ],
          "scale": [
            0.65,
            0.65,
            0.65
          ]
        },
        "thirdperson_lefthand": {
          "rotation": [
            0,
            90,
            37
          ],
          "translation": [
            0,
            -1.75,
            -3.5
          ],
          "scale": [
            0.65,
            0.65,
            0.65
          ]
        },
        "firstperson_righthand": {
          "rotation": [
            0,
            90,
            -17
          ],
          "translation": [
            0.75,
            3.5,
            0
          ],
          "scale": [
            0.6,
            0.6,
            0.6
          ]
        },
        "firstperson_lefthand": {
          "rotation": [
            0,
            90,
            -17
          ],
          "translation": [
            0.75,
            3.5,
            0
          ],
          "scale": [
            0.6,
            0.6,
            0.6
          ]
        },
        "ground": {
          "translation": [
            0,
            1.5,
            0
          ],
          "scale": [
            0.9,
            0.9,
            0.9
          ]
        },
        "gui": {
          "rotation": [
            35,
            -29.5,
            0
          ],
          "translation": [
            0,
            0.75,
            0
          ],
          "scale": [
            0.81,
            0.81,
            0.81
          ]
        },
        "head": {
          "translation": [
            0,
            14.25,
            0
          ]
        },
        "fixed": {
          "rotation": [
            0,
            90,
            0
          ],
          "translation": [
            0,
            1.25,
            1.25
          ],
          "scale": [
            1.15,
            1.15,
            1.15
          ]
        }
      }
    },
    "dungeons_gear:item/powershaker": {
      "credit": "Made with Blockbench",
      "textures": {
        "0": "dungeons_gear:item/powershaker",
        "particle": "dungeons_gear:item/powershaker"
      },
      "elements": [
        {
          "from": [
            5.5,
            9,
            5.5
          ],
          "to": [
            10.5,
            14,
            10.5
          ],
          "faces": {
            "north": {
              "uv": [
                0,
                5,
                5,
                10
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                5,
                5,
                10,
                10
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                0,
                5,
                5,
                10
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                5,
                5,
                10,
                10
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                3,
                0,
                8,
                5
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                8,
                0,
                13,
                5
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            7.5,
            3,
            7.5
          ],
          "to": [
            8.5,
            15,
            8.5
          ],
          "faces": {
            "north": {
              "uv": [
                2,
                4,
                3,
                16
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                2,
                4,
                3,
                16
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                2,
                4,
                3,
                16
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                2,
                4,
                3,
                16
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                2,
                4,
                3,
                5
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                2,
                15,
                3,
                16
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            7.75,
            1.25,
            8
          ],
          "to": [
            8.25,
            3,
            8
          ],
          "rotation": {
            "angle": -22.5,
            "axis": "x",
            "origin": [
              8,
              3,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                0,
                10,
                1,
                11
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                10,
                1,
                11
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                0,
                10,
                1,
                11
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                0,
                10,
                1,
                11
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                1,
                10,
                2,
                11
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                10,
                1,
                11
              ],
              "texture": "#0"
            }
          }
        },
        {
          "from": [
            7.5,
            0.25,
            8
          ],
          "to": [
            8.5,
            1.25,
            8
          ],
          "rotation": {
            "angle": -22.5,
            "axis": "x",
            "origin": [
              8,
              3,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                0,
                11,
                1,
                12
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                11,
                1,
                12
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                0,
                11,
                1,
                12
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                0,
                11,
                1,
                12
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                1,
                10,
                2,
                11
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                10,
                1,
                11
              ],
              "texture": "#0"
            }
          }
        }
      ],
      "display": {
        "thirdperson_righthand": {
          "rotation": [
            7,
            -58,
            0
          ],
          "translation": [
            -0.25,
            0.25,
            1.25
          ]
        },
        "thirdperson_lefthand": {
          "rotation": [
            7,
            -58,
            0
          ],
          "translation": [
            -0.25,
            0.25,
            1.25
          ]
        },
        "firstperson_righthand": {
          "rotation": [
            -10,
            -78,
            0
          ],
          "translation": [
            1.5,
            1.75,
            0.75
          ],
          "scale": [
            0.9,
            0.9,
            0.9
          ]
        },
        "firstperson_lefthand": {
          "rotation": [
            -10,
            -78,
            0
          ],
          "translation": [
            1.5,
            1.75,
            0.75
          ],
          "scale": [
            0.9,
            0.9,
            0.9
          ]
        },
        "ground": {
          "rotation": [
            90,
            0,
            0
          ],
          "translation": [
            0,
            -2,
            0
          ]
        },
        "gui": {
          "rotation": [
            -17,
            152,
            35
          ],
          "translation": [
            -0.5,
            0,
            0
          ],
          "scale": [
            1.1,
            1.1,
            1.1
          ]
        },
        "head": {
          "rotation": [
            94,
            1,
            -98.5
          ],
          "translation": [
            0.75,
            -4.25,
            -7.25
          ],
          "scale": [
            1.1,
            1.1,
            1.1
          ]
        },
        "fixed": {
          "rotation": [
            0,
            0,
            45
          ],
          "translation": [
            0.5,
            -0.75,
            -1.25
          ],
          "scale": [
            1.5,
            1.5,
            1.5
          ]
        }
      }
    },
    "dungeons_gear:item/full_metal_helmet": {
      "parent": "minecraft:item/generated",
      "textures": {
        "layer0": "dungeons_gear:item/armor/full_metal_helmet"
      }
    },
    "dungeons_gear:item/full_metal_chestplate": {
      "parent": "minecraft:item/generated",
      "textures": {
        "layer0": "dungeons_gear:item/armor/full_metal_chestplate"
      }
    },
    "dungeons_gear:item/masters_bow": {
      "credit": "Made with Blockbench",
      "parent": "item/generated",
      "textures": {
        "layer0": "dungeons_gear:item/masters_bow"
      },
      "gui_light": "front",
      "overrides": [
        {
          "predicate": {
            "pulling": 1
          },
          "model": "dungeons_gear:item/masters_bow_pulling_0"
        },
        {
          "predicate": {
            "pulling": 1,
            "pull": 0.65
          },
          "model": "dungeons_gear:item/masters_bow_pulling_1"
        },
        {
          "predicate": {
            "pulling": 1,
            "pull": 0.9
          },
          "model": "dungeons_gear:item/masters_bow_pulling_2"
        }
      ],
      "display": {
        "thirdperson_righthand": {
          "rotation": [
            -80,
            260,
            -40
          ],
          "translation": [
            -1,
            -2,
            2.5
          ],
          "scale": [
            2,
            2,
            1
          ]
        },
        "thirdperson_lefthand": {
          "rotation": [
            -80,
            -280,
            40
          ],
          "translation": [
            -1,
            -2,
            2.5
          ],
          "scale": [
            2,
            2,
            1
          ]
        },
        "firstperson_righthand": {
          "rotation": [
            0,
            -90,
            25
          ],
          "translation": [
            1.13,
            3.2,
            1.13
          ],
          "scale": [
            2,
            2,
            1
          ]
        },
        "firstperson_lefthand": {
          "rotation": [
            0,
            90,
            -25
          ],
          "translation": [
            1.13,
            3.2,
            1.13
          ],
          "scale": [
            2,
            2,
            1
          ]
        },
        "gui": {
          "scale": [
            1.75,
            1.75,
            1.75
          ]
        },
        "fixed": {
          "scale": [
            1.75,
            1.75,
            1.75
          ]
        }
      }
    },
    "dungeons_gear:item/flaming_quiver": {
      "credit": "Made with Blockbench",
      "texture_size": [
        32,
        16
      ],
      "textures": {
        "0": "dungeons_gear:item/flaming_quiver",
        "particle": "dungeons_gear:item/flaming_quiver"
      },
      "elements": [
        {
          "name": "quiver",
          "from": [
            7,
            0,
            7
          ],
          "to": [
            9.5,
            7,
            7
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              15,
              8,
              15
            ]
          },
          "faces": {
            "north": {
              "uv": [
                1.5,
                0,
                4,
                14
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                0,
                0,
                7
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                4,
                0,
                6.5,
                14
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                0,
                0,
                0,
                7
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0,
                0,
                1.25,
                0
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                0,
                1.25,
                0
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "quiver",
          "from": [
            7,
            0,
            8.5
          ],
          "to": [
            9.5,
            7,
            8.5
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              15,
              8,
              15
            ]
          },
          "faces": {
            "north": {
              "uv": [
                4,
                0,
                6.5,
                14
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                0,
                0,
                7
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                1.5,
                0,
                4,
                14
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                0,
                0,
                0,
                7
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0,
                0,
                1.25,
                0
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                0,
                1.25,
                0
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "quiver",
          "from": [
            9.5,
            0,
            7
          ],
          "to": [
            9.5,
            7,
            8.5
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              15,
              8,
              15
            ]
          },
          "faces": {
            "north": {
              "uv": [
                0,
                0,
                0,
                7
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                0,
                1.5,
                14
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                0,
                0,
                0,
                7
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                8,
                0,
                9.5,
                14
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0,
                0,
                0,
                1.5
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                0,
                0,
                1.5
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "quiver",
          "from": [
            7,
            0,
            7
          ],
          "to": [
            7,
            7,
            8.5
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              15,
              8,
              15
            ]
          },
          "faces": {
            "north": {
              "uv": [
                0,
                0,
                0,
                7
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                8,
                0,
                9.5,
                14
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                0,
                0,
                0,
                7
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                6.5,
                0,
                8,
                14
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0,
                0,
                0,
                1.5
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                0,
                0,
                1.5
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "quiver",
          "from": [
            7,
            0,
            7
          ],
          "to": [
            9.5,
            0,
            8.5
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              15,
              8,
              15
            ]
          },
          "faces": {
            "north": {
              "uv": [
                0,
                0,
                1.25,
                0
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                0,
                0.75,
                0
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                0,
                0,
                1.25,
                0
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                0,
                0,
                0.75,
                0
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                4.5,
                4,
                6,
                7
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                2,
                4,
                3.5,
                7
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "strap",
          "from": [
            5,
            0.5,
            7.75
          ],
          "to": [
            7,
            6,
            7.75
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              14,
              8.5,
              14.75
            ]
          },
          "faces": {
            "north": {
              "uv": [
                9.5,
                2,
                11.5,
                13
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                0,
                0,
                5.5
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                11.5,
                2,
                13.5,
                13
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                0,
                0,
                0,
                5.5
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0,
                0,
                1,
                0
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                0,
                1,
                0
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "shaft",
          "from": [
            7.85,
            1.85,
            7.15
          ],
          "to": [
            8.85,
            2.35,
            7.65
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              8.85,
              1.85,
              7.65
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.5,
                0,
                11.5,
                1
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "south": {
              "uv": [
                11.5,
                0,
                12.5,
                1
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            }
          }
        },
        {
          "name": "shaft",
          "from": [
            7.35,
            2.35,
            7.15
          ],
          "to": [
            8.35,
            2.85,
            7.65
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              8.85,
              1.85,
              7.65
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.5,
                0,
                11.5,
                1
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "south": {
              "uv": [
                11.5,
                0,
                12.5,
                1
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            }
          }
        },
        {
          "name": "shaft",
          "from": [
            6.85,
            2.85,
            7.15
          ],
          "to": [
            7.85,
            3.35,
            7.65
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              8.85,
              1.85,
              7.65
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.5,
                0,
                11.5,
                1
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "south": {
              "uv": [
                11.5,
                0,
                12.5,
                1
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            }
          }
        },
        {
          "name": "shaft",
          "from": [
            6.35,
            3.35,
            7.15
          ],
          "to": [
            7.35,
            3.85,
            7.65
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              8.85,
              1.85,
              7.65
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.5,
                0,
                11.5,
                1
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "south": {
              "uv": [
                11.5,
                0,
                12.5,
                1
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            }
          }
        },
        {
          "name": "shaft",
          "from": [
            5.85,
            3.85,
            7.15
          ],
          "to": [
            6.85,
            4.35,
            7.65
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              8.85,
              1.85,
              7.65
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.5,
                0,
                11.5,
                1
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "south": {
              "uv": [
                11.5,
                0,
                12.5,
                1
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            }
          }
        },
        {
          "name": "shaft",
          "from": [
            5.35,
            4.35,
            7.15
          ],
          "to": [
            6.35,
            4.85,
            7.65
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              8.85,
              1.85,
              7.65
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.5,
                0,
                11.5,
                1
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "south": {
              "uv": [
                11.5,
                0,
                12.5,
                1
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            }
          }
        },
        {
          "name": "shaft",
          "from": [
            4.85,
            4.85,
            7.15
          ],
          "to": [
            5.85,
            5.35,
            7.65
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              8.85,
              1.85,
              7.65
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.5,
                0,
                11.5,
                1
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "south": {
              "uv": [
                11.5,
                0,
                12.5,
                1
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            }
          }
        },
        {
          "name": "shaft",
          "from": [
            4.35,
            5.35,
            7.15
          ],
          "to": [
            5.35,
            5.85,
            7.65
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              8.85,
              1.85,
              7.65
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.5,
                0,
                11.5,
                1
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "south": {
              "uv": [
                11.5,
                0,
                12.5,
                1
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            }
          }
        },
        {
          "name": "flame",
          "from": [
            3.35,
            5.85,
            7.15
          ],
          "to": [
            4.85,
            6.85,
            7.65
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              8.85,
              1.85,
              7.65
            ]
          },
          "faces": {
            "north": {
              "uv": [
                14,
                8,
                15.5,
                10
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                14,
                8,
                14.5,
                10
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                14,
                11,
                15.5,
                13
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                14,
                0,
                14.5,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "up": {
              "uv": [
                14,
                0,
                14.5,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                14,
                0,
                14.5,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            }
          }
        },
        {
          "name": "flame",
          "from": [
            2.85,
            6.35,
            7.15
          ],
          "to": [
            4.35,
            7.35,
            7.65
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              8.85,
              1.85,
              7.65
            ]
          },
          "faces": {
            "north": {
              "uv": [
                14,
                2,
                15.5,
                4
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                15,
                3,
                15.5,
                4
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "south": {
              "uv": [
                14,
                5,
                15.5,
                7
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                14,
                0,
                14.5,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "up": {
              "uv": [
                14,
                0,
                14.5,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                0,
                0.25,
                1.5
              ],
              "rotation": 90,
              "texture": "#0"
            }
          }
        },
        {
          "name": "flame",
          "from": [
            3.35,
            7.35,
            7.15
          ],
          "to": [
            3.85,
            7.85,
            7.65
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              8.85,
              1.85,
              7.65
            ]
          },
          "faces": {
            "north": {
              "uv": [
                14,
                0,
                14.5,
                1
              ],
              "rotation": 270,
              "texture": "#0"
            },
            "east": {
              "uv": [
                15,
                3,
                15.5,
                4
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "south": {
              "uv": [
                14,
                0,
                14.5,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "west": {
              "uv": [
                0,
                0,
                0.25,
                0.5
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "up": {
              "uv": [
                14,
                0,
                14.5,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                0,
                0.25,
                0.5
              ],
              "rotation": 90,
              "texture": "#0"
            }
          }
        },
        {
          "name": "shaft",
          "from": [
            6.85,
            2.65,
            7.75
          ],
          "to": [
            7.85,
            3.15,
            8.25
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              7.85,
              2.65,
              8.25
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.5,
                0,
                11.5,
                1
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "south": {
              "uv": [
                11.5,
                0,
                12.5,
                1
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            }
          }
        },
        {
          "name": "shaft",
          "from": [
            6.35,
            3.15,
            7.75
          ],
          "to": [
            7.35,
            3.65,
            8.25
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              7.85,
              2.65,
              8.25
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.5,
                0,
                11.5,
                1
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "south": {
              "uv": [
                11.5,
                0,
                12.5,
                1
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            }
          }
        },
        {
          "name": "shaft",
          "from": [
            5.85,
            3.65,
            7.75
          ],
          "to": [
            6.85,
            4.15,
            8.25
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              7.85,
              2.65,
              8.25
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.5,
                0,
                11.5,
                1
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "south": {
              "uv": [
                11.5,
                0,
                12.5,
                1
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            }
          }
        },
        {
          "name": "shaft",
          "from": [
            5.35,
            4.15,
            7.75
          ],
          "to": [
            6.35,
            4.65,
            8.25
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              7.85,
              2.65,
              8.25
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.5,
                0,
                11.5,
                1
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "south": {
              "uv": [
                11.5,
                0,
                12.5,
                1
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            }
          }
        },
        {
          "name": "shaft",
          "from": [
            4.85,
            4.65,
            7.75
          ],
          "to": [
            5.85,
            5.15,
            8.25
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              7.85,
              2.65,
              8.25
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.5,
                0,
                11.5,
                1
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "south": {
              "uv": [
                11.5,
                0,
                12.5,
                1
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            }
          }
        },
        {
          "name": "shaft",
          "from": [
            4.35,
            5.15,
            7.75
          ],
          "to": [
            5.35,
            5.65,
            8.25
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              7.85,
              2.65,
              8.25
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.5,
                0,
                11.5,
                1
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "south": {
              "uv": [
                11.5,
                0,
                12.5,
                1
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            }
          }
        },
        {
          "name": "shaft",
          "from": [
            3.85,
            5.65,
            7.75
          ],
          "to": [
            4.85,
            6.15,
            8.25
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              7.85,
              2.65,
              8.25
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.5,
                0,
                11.5,
                1
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "south": {
              "uv": [
                11.5,
                0,
                12.5,
                1
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            }
          }
        },
        {
          "name": "shaft",
          "from": [
            3.35,
            6.15,
            7.75
          ],
          "to": [
            4.35,
            6.65,
            8.25
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              7.85,
              2.65,
              8.25
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.5,
                0,
                11.5,
                1
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "south": {
              "uv": [
                11.5,
                0,
                12.5,
                1
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                10.5,
                0,
                11,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            }
          }
        },
        {
          "name": "flame",
          "from": [
            2.35,
            6.65,
            7.75
          ],
          "to": [
            3.85,
            7.65,
            8.25
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              7.85,
              2.65,
              8.25
            ]
          },
          "faces": {
            "north": {
              "uv": [
                14,
                8,
                15.5,
                10
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                14,
                8,
                14.5,
                10
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                14,
                11,
                15.5,
                13
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                14,
                0,
                14.5,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "up": {
              "uv": [
                14,
                0,
                14.5,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                14,
                0,
                14.5,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            }
          }
        },
        {
          "name": "flame",
          "from": [
            1.85,
            7.15,
            7.75
          ],
          "to": [
            3.35,
            8.15,
            8.25
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              7.85,
              2.65,
              8.25
            ]
          },
          "faces": {
            "north": {
              "uv": [
                14,
                2,
                15.5,
                4
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                15,
                3,
                15.5,
                4
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "south": {
              "uv": [
                14,
                5,
                15.5,
                7
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                14,
                0,
                14.5,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "up": {
              "uv": [
                14,
                0,
                14.5,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                0,
                0.25,
                1.5
              ],
              "rotation": 90,
              "texture": "#0"
            }
          }
        },
        {
          "name": "flame",
          "from": [
            2.35,
            8.15,
            7.75
          ],
          "to": [
            2.85,
            8.65,
            8.25
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              7.85,
              2.65,
              8.25
            ]
          },
          "faces": {
            "north": {
              "uv": [
                14,
                0,
                14.5,
                1
              ],
              "rotation": 270,
              "texture": "#0"
            },
            "east": {
              "uv": [
                15,
                3,
                15.5,
                4
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "south": {
              "uv": [
                14,
                0,
                14.5,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "west": {
              "uv": [
                0,
                0,
                0.25,
                0.5
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "up": {
              "uv": [
                14,
                0,
                14.5,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                0,
                0.25,
                0.5
              ],
              "rotation": 90,
              "texture": "#0"
            }
          }
        }
      ],
      "display": {
        "thirdperson_righthand": {
          "rotation": [
            0,
            -120,
            0
          ],
          "translation": [
            -1,
            5,
            0
          ],
          "scale": [
            1.8,
            1.8,
            1.8
          ]
        },
        "thirdperson_lefthand": {
          "rotation": [
            0,
            60,
            0
          ],
          "translation": [
            -0.25,
            5,
            0.25
          ],
          "scale": [
            1.8,
            1.8,
            1.8
          ]
        },
        "firstperson_righthand": {
          "rotation": [
            0,
            103,
            0
          ],
          "translation": [
            0,
            7.25,
            2.5
          ]
        },
        "firstperson_lefthand": {
          "rotation": [
            0,
            -73,
            0
          ],
          "translation": [
            -0.25,
            7.25,
            2.5
          ]
        },
        "ground": {
          "rotation": [
            90,
            0,
            90
          ],
          "translation": [
            -4.5,
            -3.75,
            -0.5
          ],
          "scale": [
            1.65,
            1.65,
            1.65
          ]
        },
        "gui": {
          "rotation": [
            -4,
            146,
            28
          ],
          "translation": [
            2.75,
            4,
            0
          ],
          "scale": [
            1.52,
            1.52,
            1.52
          ]
        },
        "head": {
          "rotation": [
            -84,
            41,
            -6
          ],
          "translation": [
            10,
            3.75,
            -9.25
          ],
          "scale": [
            2.69,
            2.69,
            2.69
          ]
        },
        "fixed": {
          "rotation": [
            0,
            0,
            26
          ],
          "translation": [
            -2.75,
            4.75,
            0
          ],
          "scale": [
            1.86,
            1.86,
            1.86
          ]
        }
      }
    },
    "dungeons_gear:item/satchel_of_elixirs": {
      "credit": "Made with Blockbench",
      "texture_size": [
        64,
        64
      ],
      "textures": {
        "0": "dungeons_gear:item/satchel_of_elixirs",
        "particle": "dungeons_gear:item/satchel_of_elixirs"
      },
      "elements": [
        {
          "name": "basket",
          "from": [
            4,
            0,
            4
          ],
          "to": [
            12,
            8.5,
            12
          ],
          "faces": {
            "north": {
              "uv": [
                0,
                4,
                4,
                8.25
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                12,
                4,
                16,
                8.25
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                8,
                4,
                12,
                8.25
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                4,
                4,
                8,
                8.25
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                4,
                0,
                8,
                4
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                8,
                0,
                12,
                4
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "handle",
          "from": [
            7,
            8.5,
            4
          ],
          "to": [
            9,
            12,
            4
          ],
          "faces": {
            "north": {
              "uv": [
                12,
                2.25,
                13,
                4
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                0,
                4,
                3.75
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                12,
                2.25,
                13,
                4
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                0,
                0,
                4,
                3.75
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0,
                0,
                4,
                3.75
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                0,
                4,
                3.75
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "handle",
          "from": [
            7,
            8.5,
            12
          ],
          "to": [
            9,
            12,
            12
          ],
          "faces": {
            "north": {
              "uv": [
                12,
                2.25,
                13,
                4
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                0,
                4,
                3.75
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                12,
                2.25,
                13,
                4
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                0,
                0,
                4,
                3.75
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0,
                0,
                4,
                3.75
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                0,
                4,
                3.75
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "handle",
          "from": [
            7,
            12,
            4
          ],
          "to": [
            9,
            12,
            12
          ],
          "faces": {
            "north": {
              "uv": [
                0,
                0,
                1,
                1.75
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                0,
                4,
                3.75
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                0,
                0,
                1,
                1.75
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                0,
                0,
                4,
                3.75
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                13,
                0,
                14,
                4
              ],
              "rotation": 180,
              "texture": "#0"
            },
            "down": {
              "uv": [
                13,
                0,
                14,
                4
              ],
              "texture": "#0"
            }
          }
        }
      ],
      "display": {
        "thirdperson_righthand": {
          "rotation": [
            0,
            90,
            47
          ],
          "translation": [
            0.5,
            -4,
            -1.25
          ],
          "scale": [
            0.9,
            0.9,
            0.9
          ]
        },
        "thirdperson_lefthand": {
          "rotation": [
            0,
            90,
            47
          ],
          "translation": [
            0.5,
            -4,
            -1.25
          ],
          "scale": [
            0.9,
            0.9,
            0.9
          ]
        },
        "firstperson_righthand": {
          "rotation": [
            0,
            90,
            12
          ],
          "translation": [
            1,
            4.5,
            0.75
          ],
          "scale": [
            0.75,
            0.75,
            0.75
          ]
        },
        "firstperson_lefthand": {
          "rotation": [
            0,
            90,
            12
          ],
          "translation": [
            1,
            4.5,
            0.75
          ],
          "scale": [
            0.75,
            0.75,
            0.75
          ]
        },
        "ground": {
          "translation": [
            0,
            2.5,
            0
          ]
        },
        "gui": {
          "rotation": [
            31.5,
            156,
            0
          ],
          "translation": [
            0,
            2,
            0
          ],
          "scale": [
            1.02,
            1.02,
            1.02
          ]
        },
        "head": {
          "translation": [
            0,
            15.25,
            0
          ],
          "scale": [
            1.1,
            1.1,
            1.1
          ]
        },
        "fixed": {
          "translation": [
            0,
            2.75,
            1.5
          ],
          "scale": [
            1.42,
            1.42,
            1.42
          ]
        }
      }
    },
    "dungeons_gear:item/highland_chestplate": {
      "parent": "minecraft:item/generated",
      "textures": {
        "layer0": "dungeons_gear:item/armor/highland_chestplate"
      }
    },
    "dungeons_gear:item/highland_helmet": {
      "parent": "minecraft:item/generated",
      "textures": {
        "layer0": "dungeons_gear:item/armor/highland_helmet"
      }
    },
    "dungeons_gear:item/shock_powder": {
      "credit": "Made with Blockbench",
      "texture_size": [
        56,
        36
      ],
      "textures": {
        "0": "dungeons_gear:item/shock_powder",
        "particle": "dungeons_gear:item/shock_powder"
      },
      "elements": [
        {
          "name": "thingy",
          "from": [
            7.5,
            5.25,
            7.25
          ],
          "to": [
            7.5,
            6.5,
            8.75
          ],
          "rotation": {
            "angle": 22.5,
            "axis": "z",
            "origin": [
              7.5,
              5.25,
              7.75
            ]
          },
          "faces": {
            "north": {
              "uv": [
                0,
                0,
                0,
                0.44444
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                10.85714,
                2.22222,
                12.57143,
                4.44444
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                0,
                0,
                0,
                0.44444
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                10.85714,
                0,
                12.57143,
                2.22222
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0,
                0,
                0,
                0.66667
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                0,
                0,
                0.66667
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "thingy",
          "from": [
            8.5,
            5.25,
            7.25
          ],
          "to": [
            8.5,
            6.5,
            8.75
          ],
          "rotation": {
            "angle": -22.5,
            "axis": "z",
            "origin": [
              8.5,
              5.25,
              7.75
            ]
          },
          "faces": {
            "north": {
              "uv": [
                0,
                0,
                0,
                0.44444
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                9.14286,
                2.22222,
                10.85714,
                4.44444
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                0,
                0,
                0,
                0.44444
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                9.14286,
                0,
                10.85714,
                2.22222
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0,
                0,
                0,
                0.66667
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                0,
                0,
                0.66667
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "thingy",
          "from": [
            7.25,
            5.25,
            8.5
          ],
          "to": [
            8.75,
            6.5,
            8.5
          ],
          "rotation": {
            "angle": 22.5,
            "axis": "x",
            "origin": [
              7.75,
              5.25,
              8.5
            ]
          },
          "faces": {
            "north": {
              "uv": [
                9.14286,
                0,
                10.85714,
                2.22222
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                0,
                0,
                0.44444
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                9.14286,
                2.22222,
                10.85714,
                4.44444
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                0,
                0,
                0,
                0.44444
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0,
                0,
                0.42857,
                0
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                0,
                0.42857,
                0
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "thingy",
          "from": [
            7.25,
            5.25,
            7.5
          ],
          "to": [
            8.75,
            6.5,
            7.5
          ],
          "rotation": {
            "angle": -22.5,
            "axis": "x",
            "origin": [
              7.75,
              5.25,
              7.5
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.85714,
                0,
                12.57143,
                2.22222
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                0,
                0,
                0.44444
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                10.85714,
                2.22222,
                12.57143,
                4.44444
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                0,
                0,
                0,
                0.44444
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0,
                0,
                0.42857,
                0
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                0,
                0.42857,
                0
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "knot",
          "from": [
            7.35,
            4.25,
            7.35
          ],
          "to": [
            8.65,
            5.25,
            8.65
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              15.35,
              12.25,
              15.35
            ]
          },
          "faces": {
            "north": {
              "uv": [
                9.14286,
                8.44444,
                10.57143,
                10.22222
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                10.57143,
                8.44444,
                12,
                10.22222
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                9.14286,
                8.44444,
                10.57143,
                10.22222
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                10.57143,
                8.44444,
                12,
                10.22222
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                9.14286,
                4.44444,
                11.71429,
                8.44444
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                0,
                0.37143,
                0.57778
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "pouch",
          "from": [
            6,
            0,
            6
          ],
          "to": [
            10,
            4.25,
            10
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              14,
              8,
              14
            ]
          },
          "faces": {
            "north": {
              "uv": [
                0,
                7.11111,
                4.57143,
                14.66667
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                4.57143,
                7.11111,
                9.14286,
                14.66667
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                4.57143,
                7.11111,
                9.14286,
                14.66667
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                4.57143,
                7.11111,
                9.14286,
                14.66667
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0,
                0,
                4.57143,
                7.11111
              ],
              "rotation": 180,
              "texture": "#0"
            },
            "down": {
              "uv": [
                4.57143,
                0,
                9.14286,
                7.11111
              ],
              "texture": "#0"
            }
          }
        }
      ],
      "display": {
        "thirdperson_righthand": {
          "rotation": [
            26,
            23,
            0
          ],
          "translation": [
            0,
            5,
            2.5
          ],
          "scale": [
            1.75,
            1.75,
            1.75
          ]
        },
        "thirdperson_lefthand": {
          "rotation": [
            25,
            23,
            0
          ],
          "translation": [
            0,
            5,
            2.5
          ],
          "scale": [
            1.75,
            1.75,
            1.75
          ]
        },
        "firstperson_righthand": {
          "rotation": [
            0,
            116,
            0
          ],
          "translation": [
            0,
            9.5,
            2.5
          ],
          "scale": [
            1.04,
            1.04,
            1.04
          ]
        },
        "firstperson_lefthand": {
          "rotation": [
            0,
            113,
            0
          ],
          "translation": [
            0.25,
            9.5,
            2.5
          ],
          "scale": [
            1.04,
            1.04,
            1.04
          ]
        },
        "ground": {
          "translation": [
            0,
            11,
            0
          ],
          "scale": [
            1.85,
            1.85,
            1.85
          ]
        },
        "gui": {
          "rotation": [
            23,
            154,
            0
          ],
          "translation": [
            0,
            10.25,
            0
          ],
          "scale": [
            2.14,
            2.14,
            2.14
          ]
        },
        "head": {
          "translation": [
            0,
            24.25,
            0
          ],
          "scale": [
            2.25,
            2.25,
            2.25
          ]
        },
        "fixed": {
          "translation": [
            0,
            14,
            0
          ],
          "scale": [
            2.69,
            2.69,
            2.69
          ]
        }
      }
    },
    "dungeons_gear:item/spider_helmet": {
      "parent": "minecraft:item/generated",
      "textures": {
        "layer0": "dungeons_gear:item/armor/spider_helmet"
      }
    },
    "dungeons_gear:item/spider_chestplate": {
      "parent": "minecraft:item/generated",
      "textures": {
        "layer0": "dungeons_gear:item/armor/spider_chestplate"
      }
    },
    "dungeons_gear:item/totem_of_shielding": {
      "credit": "Made with Blockbench",
      "texture_size": [
        32,
        32
      ],
      "textures": {
        "0": "dungeons_gear:item/totem_of_shielding",
        "particle": "dungeons_gear:item/totem_of_shielding"
      },
      "elements": [
        {
          "name": "head",
          "from": [
            6,
            6.4,
            7
          ],
          "to": [
            9.5,
            10.4,
            9
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              6,
              0,
              0
            ]
          },
          "faces": {
            "north": {
              "uv": [
                3,
                2,
                6.5,
                6
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                1,
                2,
                3,
                6
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                8.5,
                2,
                12,
                6
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                6.5,
                2,
                8.5,
                6
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                3,
                0,
                6.5,
                2
              ],
              "rotation": 180,
              "texture": "#0"
            },
            "down": {
              "uv": [
                6.5,
                0,
                10,
                2
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "ear",
          "from": [
            5,
            7.4,
            7.5
          ],
          "to": [
            6,
            8.4,
            8.5
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              6,
              0,
              0
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.5,
                6,
                11.5,
                7
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                9.5,
                6,
                10.5,
                7
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                11.5,
                6,
                12.5,
                7
              ],
              "rotation": 180,
              "texture": "#0"
            },
            "west": {
              "uv": [
                11.5,
                6,
                12.5,
                7
              ],
              "rotation": 270,
              "texture": "#0"
            },
            "up": {
              "uv": [
                11.5,
                6,
                12.5,
                7
              ],
              "rotation": 180,
              "texture": "#0"
            },
            "down": {
              "uv": [
                9.5,
                6,
                10.5,
                7
              ],
              "rotation": 90,
              "texture": "#0"
            }
          }
        },
        {
          "name": "ear",
          "from": [
            9.5,
            7.4,
            7.5
          ],
          "to": [
            10.5,
            8.4,
            8.5
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              6,
              0,
              0
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.5,
                6,
                11.5,
                7
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "east": {
              "uv": [
                11.5,
                6,
                12.5,
                7
              ],
              "rotation": 270,
              "texture": "#0"
            },
            "south": {
              "uv": [
                11.5,
                6,
                12.5,
                7
              ],
              "rotation": 180,
              "texture": "#0"
            },
            "west": {
              "uv": [
                11.5,
                6,
                12.5,
                7
              ],
              "rotation": 270,
              "texture": "#0"
            },
            "up": {
              "uv": [
                11.5,
                6,
                12.5,
                7
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                9.5,
                6,
                10.5,
                7
              ],
              "rotation": 270,
              "texture": "#0"
            }
          }
        },
        {
          "name": "neck",
          "from": [
            7,
            6,
            7.5
          ],
          "to": [
            8.5,
            6.5,
            8.5
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              6,
              0,
              0
            ]
          },
          "faces": {
            "north": {
              "uv": [
                8,
                6,
                9.5,
                6.5
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                8,
                6,
                8.5,
                6.5
              ],
              "rotation": 270,
              "texture": "#0"
            },
            "south": {
              "uv": [
                8,
                6,
                9.5,
                6.5
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                8,
                6,
                8.5,
                6.5
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                9,
                6,
                9.5,
                6.5
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                9,
                6,
                9.5,
                6.5
              ],
              "rotation": 270,
              "texture": "#0"
            }
          }
        },
        {
          "name": "chest",
          "from": [
            5,
            3,
            7
          ],
          "to": [
            10.5,
            6,
            9
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              6,
              0,
              0
            ]
          },
          "faces": {
            "north": {
              "uv": [
                2,
                8,
                7.5,
                11
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                8,
                2,
                11
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                9.5,
                8,
                15,
                11
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                7.5,
                8,
                9.5,
                11
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                2,
                6,
                7.5,
                8
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                7,
                14,
                12.5,
                16
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "tummy",
          "from": [
            5.5,
            0,
            7
          ],
          "to": [
            10,
            3,
            9
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              6,
              0,
              0
            ]
          },
          "faces": {
            "north": {
              "uv": [
                2.5,
                11,
                7,
                14
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0.5,
                11,
                2.5,
                14
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                9,
                11,
                13.5,
                14
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                7.5,
                11,
                9.5,
                14
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                2,
                6,
                7.5,
                8
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                2.5,
                14,
                7,
                16
              ],
              "texture": "#0"
            }
          }
        }
      ],
      "display": {
        "thirdperson_righthand": {
          "rotation": [
            0,
            135,
            0
          ],
          "translation": [
            -1.25,
            2.75,
            0
          ],
          "scale": [
            1.1,
            1.1,
            1.1
          ]
        },
        "thirdperson_lefthand": {
          "rotation": [
            0,
            135,
            0
          ],
          "translation": [
            -1,
            2.75,
            0
          ],
          "scale": [
            1.1,
            1.1,
            1.1
          ]
        },
        "firstperson_righthand": {
          "rotation": [
            0,
            99,
            0
          ],
          "translation": [
            1.5,
            6.25,
            2
          ]
        },
        "firstperson_lefthand": {
          "rotation": [
            0,
            98,
            0
          ],
          "translation": [
            1.75,
            6.25,
            2.5
          ]
        },
        "ground": {
          "translation": [
            0.25,
            6.25,
            -0.25
          ],
          "scale": [
            1.5,
            1.5,
            1.5
          ]
        },
        "gui": {
          "rotation": [
            26,
            142,
            0
          ],
          "translation": [
            0,
            3.5,
            0
          ],
          "scale": [
            1.37,
            1.37,
            1.37
          ]
        },
        "head": {
          "translation": [
            0.5,
            20.25,
            0
          ],
          "scale": [
            2,
            2,
            2
          ]
        },
        "fixed": {
          "translation": [
            0.5,
            5.25,
            0
          ],
          "scale": [
            1.85,
            1.85,
            1.85
          ]
        }
      }
    },
    "dungeons_gear:item/love_medallion": {
      "credit": "Made with Blockbench",
      "texture_size": [
        48,
        36
      ],
      "textures": {
        "0": "dungeons_gear:item/love_medallion",
        "particle": "dungeons_gear:item/love_medallion"
      },
      "elements": [
        {
          "name": "frame",
          "from": [
            -1.5,
            0,
            7
          ],
          "to": [
            8,
            9.5,
            8
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              8,
              0,
              8
            ]
          },
          "faces": {
            "north": {
              "uv": [
                0,
                0,
                6.33333,
                8.44444
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                6.33333,
                0,
                7,
                8.44444
              ],
              "rotation": 180,
              "texture": "#0"
            },
            "south": {
              "uv": [
                7,
                5.77778,
                13.33333,
                14.22222
              ],
              "rotation": 270,
              "texture": "#0"
            },
            "west": {
              "uv": [
                0,
                8.44444,
                6.33333,
                9.33333
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "up": {
              "uv": [
                0,
                8.44444,
                6.33333,
                9.33333
              ],
              "rotation": 180,
              "texture": "#0"
            },
            "down": {
              "uv": [
                6.33333,
                0,
                7,
                8.44444
              ],
              "rotation": 270,
              "texture": "#0"
            }
          }
        },
        {
          "name": "link",
          "from": [
            3.9,
            11.75,
            7.95
          ],
          "to": [
            6.4,
            12.25,
            8.45
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8,
              14.5,
              7.7
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.66667,
                0.44444,
                12.33333,
                0.88889
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                12.33333,
                0.44444,
                12.66667,
                0.88889
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                10.66667,
                0.44444,
                12.33333,
                0.88889
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                12.33333,
                0.44444,
                12.66667,
                0.88889
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.66667,
                0,
                12.33333,
                0.44444
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                10.66667,
                3.55556,
                12.33333,
                4
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "link",
          "from": [
            3.9,
            9.25,
            7.95
          ],
          "to": [
            4.4,
            11.75,
            8.45
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8,
              14.5,
              7.7
            ]
          },
          "faces": {
            "north": {
              "uv": [
                12,
                0.88889,
                12.33333,
                3.11111
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                12.66667,
                0.88889,
                13,
                3.55556
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                10.66667,
                0.88889,
                11,
                3.11111
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                12.33333,
                0.88889,
                12.66667,
                3.55556
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                12.33333,
                0.44444,
                12.66667,
                0.88889
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                12.33333,
                0.44444,
                12.66667,
                0.88889
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "link",
          "from": [
            5.9,
            9.25,
            7.95
          ],
          "to": [
            6.4,
            11.75,
            8.45
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8,
              14.5,
              7.7
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.66667,
                0.88889,
                11,
                3.11111
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                12.33333,
                0.88889,
                12.66667,
                3.55556
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                12,
                0.88889,
                12.33333,
                3.11111
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                12.66667,
                0.88889,
                13,
                3.55556
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                12.33333,
                0.44444,
                12.66667,
                0.88889
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                12.33333,
                0.44444,
                12.66667,
                0.88889
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "link",
          "from": [
            5.1,
            11.9,
            6.7
          ],
          "to": [
            5.6,
            12.4,
            9.2
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              4.5,
              11.5,
              7.7
            ]
          },
          "faces": {
            "north": {
              "uv": [
                12.33333,
                3.11111,
                12.66667,
                3.55556
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                10.66667,
                3.11111,
                12.33333,
                3.55556
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                12.33333,
                3.11111,
                12.66667,
                3.55556
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                10.66667,
                3.11111,
                12.33333,
                3.55556
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.66667,
                0,
                12.33333,
                0.44444
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                10.66667,
                3.55556,
                12.33333,
                4
              ],
              "rotation": 270,
              "texture": "#0"
            }
          }
        },
        {
          "name": "link",
          "from": [
            5.1,
            14.9,
            6.7
          ],
          "to": [
            5.6,
            15.4,
            9.2
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              4.5,
              11.5,
              7.7
            ]
          },
          "faces": {
            "north": {
              "uv": [
                12.33333,
                0.44444,
                12.66667,
                0.88889
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                10.66667,
                0.44444,
                12.33333,
                0.88889
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                12.33333,
                0.44444,
                12.66667,
                0.88889
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                10.66667,
                0.44444,
                12.33333,
                0.88889
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.66667,
                0,
                12.33333,
                0.44444
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                10.66667,
                3.55556,
                12.33333,
                4
              ],
              "rotation": 270,
              "texture": "#0"
            }
          }
        },
        {
          "name": "link",
          "from": [
            5.1,
            12.4,
            6.7
          ],
          "to": [
            5.6,
            14.9,
            7.2
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              4.5,
              11.5,
              7.7
            ]
          },
          "faces": {
            "north": {
              "uv": [
                12.33333,
                0.88889,
                12.66667,
                3.55556
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                12,
                0.88889,
                12.33333,
                3.11111
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                12.66667,
                0.88889,
                13,
                3.55556
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                10.66667,
                0.88889,
                11,
                3.11111
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                12.33333,
                0.44444,
                12.66667,
                0.88889
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                12.33333,
                0.44444,
                12.66667,
                0.88889
              ],
              "rotation": 270,
              "texture": "#0"
            }
          }
        },
        {
          "name": "link",
          "from": [
            5.1,
            12.4,
            8.7
          ],
          "to": [
            5.6,
            14.9,
            9.2
          ],
          "rotation": {
            "angle": -45,
            "axis": "z",
            "origin": [
              4.5,
              11.5,
              7.7
            ]
          },
          "faces": {
            "north": {
              "uv": [
                12.66667,
                0.88889,
                13,
                3.55556
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                10.66667,
                0.88889,
                11,
                3.11111
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                12.33333,
                0.88889,
                12.66667,
                3.55556
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                12,
                0.88889,
                12.33333,
                3.11111
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                12.33333,
                0.44444,
                12.66667,
                0.88889
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                12.33333,
                0.44444,
                12.66667,
                0.88889
              ],
              "rotation": 270,
              "texture": "#0"
            }
          }
        },
        {
          "name": "link",
          "from": [
            6.75,
            15,
            7.45
          ],
          "to": [
            9.25,
            15.5,
            7.95
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8,
              15.5,
              7.7
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.66667,
                0.44444,
                12.33333,
                0.88889
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                12.33333,
                0.44444,
                12.66667,
                0.88889
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                10.66667,
                0.44444,
                12.33333,
                0.88889
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                12.33333,
                0.44444,
                12.66667,
                0.88889
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.66667,
                0,
                12.33333,
                0.44444
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                10.66667,
                3.55556,
                12.33333,
                4
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "link",
          "from": [
            6.75,
            12,
            7.45
          ],
          "to": [
            7.25,
            15,
            7.95
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8,
              15.5,
              7.7
            ]
          },
          "faces": {
            "north": {
              "uv": [
                12,
                0.88889,
                12.33333,
                3.55556
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                12.66667,
                0.88889,
                13,
                3.55556
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                10.66667,
                0.88889,
                11,
                3.55556
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                12.33333,
                0.88889,
                12.66667,
                3.55556
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                12.33333,
                0.44444,
                12.66667,
                0.88889
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                12.33333,
                0.44444,
                12.66667,
                0.88889
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "link",
          "from": [
            8.75,
            12,
            7.45
          ],
          "to": [
            9.25,
            15,
            7.95
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8,
              15.5,
              7.7
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.66667,
                0.88889,
                11,
                3.55556
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                12.33333,
                0.88889,
                12.66667,
                3.55556
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                12,
                0.88889,
                12.33333,
                3.55556
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                12.66667,
                0.88889,
                13,
                3.55556
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                12.33333,
                0.44444,
                12.66667,
                0.88889
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                12.33333,
                0.44444,
                12.66667,
                0.88889
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "link",
          "from": [
            3.9,
            8.75,
            7.95
          ],
          "to": [
            6.4,
            9.25,
            8.45
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              8,
              14.5,
              7.7
            ]
          },
          "faces": {
            "north": {
              "uv": [
                10.66667,
                3.11111,
                12.33333,
                3.55556
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                12.33333,
                3.11111,
                12.66667,
                3.55556
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                10.66667,
                3.11111,
                12.33333,
                3.55556
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                12.33333,
                3.11111,
                12.66667,
                3.55556
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.66667,
                0,
                12.33333,
                0.44444
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                10.66667,
                3.55556,
                12.33333,
                4
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "gem",
          "from": [
            9,
            9.2,
            6.5
          ],
          "to": [
            10.5,
            9.7,
            7
          ],
          "faces": {
            "north": {
              "uv": [
                0.66667,
                9.33333,
                1.66667,
                9.77778
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                7,
                6.66667,
                7.33333,
                7.11111
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                2.33333,
                3.11111,
                4,
                5.33333
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                7,
                7.55556,
                7.33333,
                8
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.33333,
                5.77778,
                11.33333,
                6.22222
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                7,
                7.11111,
                7.33333,
                7.55556
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "gem",
          "from": [
            5.5,
            9.2,
            6.5
          ],
          "to": [
            7,
            9.7,
            7
          ],
          "faces": {
            "north": {
              "uv": [
                3,
                9.33333,
                4,
                9.77778
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                7,
                6.66667,
                7.33333,
                7.11111
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                2.33333,
                3.11111,
                4,
                5.33333
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                7,
                7.55556,
                7.33333,
                8
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.33333,
                5.77778,
                11.33333,
                6.22222
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                7,
                7.11111,
                7.33333,
                7.55556
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "gem",
          "from": [
            5,
            8.7,
            6.5
          ],
          "to": [
            7.5,
            9.2,
            7
          ],
          "faces": {
            "north": {
              "uv": [
                2.66667,
                9.77778,
                4.33333,
                10.22222
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                7,
                6.66667,
                7.33333,
                7.11111
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                2.33333,
                3.11111,
                4,
                5.33333
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                7,
                7.55556,
                7.33333,
                8
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.33333,
                5.77778,
                11.33333,
                6.22222
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                7,
                7.11111,
                7.33333,
                7.55556
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "gem",
          "from": [
            8.5,
            8.7,
            6.5
          ],
          "to": [
            11,
            9.2,
            7
          ],
          "faces": {
            "north": {
              "uv": [
                0.33333,
                9.77778,
                2,
                10.22222
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                7,
                6.22222,
                7.33333,
                6.66667
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                2.33333,
                3.11111,
                4,
                5.33333
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                7,
                7.55556,
                7.33333,
                8
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.33333,
                5.77778,
                11.33333,
                6.22222
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                7,
                7.11111,
                7.33333,
                7.55556
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "gem",
          "from": [
            4.5,
            5.7,
            6.5
          ],
          "to": [
            11.5,
            8.7,
            7
          ],
          "faces": {
            "north": {
              "uv": [
                0,
                10.22222,
                4.66667,
                12.88889
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                7,
                6.66667,
                7.33333,
                9.33333
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                2.33333,
                3.11111,
                4,
                5.33333
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                7,
                7.11111,
                7.33333,
                7.55556
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.33333,
                5.77778,
                11.33333,
                6.22222
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                7,
                7.11111,
                7.33333,
                7.55556
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "gem",
          "from": [
            5,
            5.2,
            6.5
          ],
          "to": [
            11,
            5.7,
            7
          ],
          "faces": {
            "north": {
              "uv": [
                0.33333,
                12.88889,
                4.33333,
                13.33333
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                7,
                7.55556,
                7.33333,
                8
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                2.33333,
                3.11111,
                4,
                5.33333
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                7,
                7.55556,
                7.33333,
                8
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.33333,
                5.77778,
                10.66667,
                6.22222
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                7,
                7.11111,
                7.33333,
                7.55556
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "gem",
          "from": [
            5.5,
            4.7,
            6.5
          ],
          "to": [
            10.5,
            5.2,
            7
          ],
          "faces": {
            "north": {
              "uv": [
                0.66667,
                13.33333,
                4,
                13.77778
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                7,
                7.55556,
                7.33333,
                8
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                2.33333,
                3.11111,
                4,
                5.33333
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                7,
                7.55556,
                7.33333,
                8
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.33333,
                5.77778,
                10.66667,
                6.22222
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                7,
                7.11111,
                7.33333,
                7.55556
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "gem",
          "from": [
            6,
            4.2,
            6.5
          ],
          "to": [
            10,
            4.7,
            7
          ],
          "faces": {
            "north": {
              "uv": [
                1,
                13.77778,
                3.66667,
                14.22222
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                7,
                7.55556,
                7.33333,
                8
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                2.33333,
                3.11111,
                4,
                5.33333
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                7,
                7.55556,
                7.33333,
                8
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.33333,
                5.77778,
                10.66667,
                6.22222
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                7,
                7.11111,
                7.33333,
                7.55556
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "gem",
          "from": [
            6.5,
            3.7,
            6.5
          ],
          "to": [
            9.5,
            4.2,
            7
          ],
          "faces": {
            "north": {
              "uv": [
                1.33333,
                14.22222,
                3.33333,
                14.66667
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                7,
                7.55556,
                7.33333,
                8
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                2.33333,
                3.11111,
                4,
                5.33333
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                7,
                7.55556,
                7.33333,
                8
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.33333,
                5.77778,
                10.66667,
                6.22222
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                7,
                7.11111,
                7.33333,
                7.55556
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "gem",
          "from": [
            7.5,
            3.2,
            6.5
          ],
          "to": [
            8.5,
            3.7,
            7
          ],
          "faces": {
            "north": {
              "uv": [
                2,
                14.66667,
                2.66667,
                15.11111
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                7,
                7.55556,
                7.33333,
                8
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                2.33333,
                3.11111,
                4,
                5.33333
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                7,
                7.55556,
                7.33333,
                8
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.33333,
                5.77778,
                10.66667,
                6.22222
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                7,
                7.11111,
                7.33333,
                7.55556
              ],
              "texture": "#0"
            }
          }
        }
      ],
      "display": {
        "thirdperson_righthand": {
          "rotation": [
            0,
            20.5,
            0
          ],
          "translation": [
            0.25,
            -1,
            0
          ],
          "scale": [
            0.9,
            0.9,
            0.9
          ]
        },
        "thirdperson_lefthand": {
          "rotation": [
            0,
            20.5,
            0
          ],
          "translation": [
            0.25,
            -1,
            0
          ],
          "scale": [
            0.9,
            0.9,
            0.9
          ]
        },
        "firstperson_righthand": {
          "rotation": [
            22.5,
            91,
            -15
          ],
          "translation": [
            3.5,
            2.5,
            0.25
          ]
        },
        "firstperson_lefthand": {
          "rotation": [
            22.5,
            91,
            -15
          ],
          "translation": [
            3.5,
            2.5,
            0.25
          ]
        },
        "ground": {
          "rotation": [
            90,
            0,
            0
          ],
          "translation": [
            0,
            -3,
            0.75
          ]
        },
        "gui": {
          "rotation": [
            -13.5,
            150,
            12.5
          ],
          "translation": [
            0.5,
            0.25,
            0
          ],
          "scale": [
            1.02,
            1.02,
            1.02
          ]
        },
        "head": {
          "rotation": [
            90,
            0,
            25
          ],
          "translation": [
            1.25,
            6.5,
            1
          ]
        },
        "fixed": {
          "translation": [
            0,
            0.25,
            0.25
          ],
          "scale": [
            1.26,
            1.26,
            1.26
          ]
        }
      }
    },
    "dungeons_gear:item/wind_horn": {
      "credit": "Made with Blockbench",
      "texture_size": [
        32,
        32
      ],
      "textures": {
        "0": "dungeons_gear:item/wind_horn",
        "particle": "dungeons_gear:item/wind_horn"
      },
      "elements": [
        {
          "name": "end",
          "from": [
            7,
            1.5,
            5.25
          ],
          "to": [
            9,
            2,
            6.25
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              2,
              -1,
              2.25
            ]
          },
          "faces": {
            "north": {
              "uv": [
                2,
                3.5,
                4,
                4
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                1,
                3.5,
                2,
                4
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                6,
                3.5,
                8,
                4
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                4,
                3.5,
                5,
                4
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                6.5,
                0,
                7.5,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                4,
                0,
                6,
                1
              ],
              "rotation": 180,
              "texture": "#0"
            }
          }
        },
        {
          "name": "end",
          "from": [
            7,
            3,
            5.25
          ],
          "to": [
            9,
            3.5,
            6.25
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              2,
              -1,
              2.25
            ]
          },
          "faces": {
            "north": {
              "uv": [
                2,
                2,
                4,
                2.5
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                1,
                2,
                2,
                2.5
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                6,
                2,
                8,
                2.5
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                4,
                2,
                5,
                2.5
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                2,
                1,
                4,
                2
              ],
              "rotation": 180,
              "texture": "#0"
            },
            "down": {
              "uv": [
                6.5,
                0,
                7.5,
                1
              ],
              "rotation": 270,
              "texture": "#0"
            }
          }
        },
        {
          "name": "end",
          "from": [
            7,
            2,
            5.25
          ],
          "to": [
            7.5,
            3,
            6.25
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              2,
              -1,
              2.25
            ]
          },
          "faces": {
            "north": {
              "uv": [
                3.5,
                2.5,
                4,
                3.5
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                6.5,
                0,
                7.5,
                1
              ],
              "rotation": 180,
              "texture": "#0"
            },
            "south": {
              "uv": [
                6,
                2.5,
                6.5,
                3.5
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                4,
                2.5,
                5,
                3.5
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                5,
                3,
                5.5,
                3.5
              ],
              "rotation": 180,
              "texture": "#0"
            },
            "down": {
              "uv": [
                5,
                3,
                5.5,
                3.5
              ],
              "rotation": 270,
              "texture": "#0"
            }
          }
        },
        {
          "name": "end",
          "from": [
            8.5,
            2,
            5.25
          ],
          "to": [
            9,
            3,
            6.25
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              2,
              -1,
              2.25
            ]
          },
          "faces": {
            "north": {
              "uv": [
                2,
                2.5,
                2.5,
                3.5
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                1,
                2.5,
                2,
                3.5
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                7.5,
                2.5,
                8,
                3.5
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                6.5,
                0,
                7.5,
                1
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                5,
                3,
                5.5,
                3.5
              ],
              "rotation": 180,
              "texture": "#0"
            },
            "down": {
              "uv": [
                5,
                3,
                5.5,
                3.5
              ],
              "rotation": 270,
              "texture": "#0"
            }
          }
        },
        {
          "name": "end",
          "from": [
            7,
            1.5,
            6.25
          ],
          "to": [
            9,
            3.5,
            7.25
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              2,
              -1,
              2.25
            ]
          },
          "faces": {
            "north": {
              "uv": [
                8,
                2,
                10,
                4
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                2,
                1,
                4
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                6,
                2,
                8,
                4
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                5,
                2,
                6,
                4
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                2,
                0,
                4,
                1
              ],
              "rotation": 180,
              "texture": "#0"
            },
            "down": {
              "uv": [
                4,
                1,
                6,
                2
              ],
              "rotation": 180,
              "texture": "#0"
            }
          }
        },
        {
          "name": "middle",
          "from": [
            7.45,
            1.75,
            7.25
          ],
          "to": [
            8.55,
            3.25,
            8.75
          ],
          "rotation": {
            "angle": -22.5,
            "axis": "x",
            "origin": [
              8,
              1.75,
              7.25
            ]
          },
          "faces": {
            "north": {
              "uv": [
                0,
                5,
                1,
                6.5
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                3.5,
                5,
                5,
                6.5
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                2.5,
                5,
                3.5,
                6.5
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                1,
                5,
                2.5,
                6.5
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                1,
                4,
                2,
                5
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                2.5,
                4,
                4,
                5
              ],
              "rotation": 270,
              "texture": "#0"
            }
          }
        },
        {
          "name": "middle",
          "from": [
            7.5,
            2.95,
            8.55
          ],
          "to": [
            8.5,
            4.45,
            10.05
          ],
          "rotation": {
            "angle": -45,
            "axis": "x",
            "origin": [
              8,
              2.5,
              9.25
            ]
          },
          "faces": {
            "north": {
              "uv": [
                5.5,
                5,
                6.5,
                6.5
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                8.5,
                5,
                10,
                6.5
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                7.5,
                5,
                8.5,
                6.5
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                6,
                5,
                7.5,
                6.5
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                6,
                4,
                7.5,
                5
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                7.5,
                4,
                9,
                5
              ],
              "rotation": 270,
              "texture": "#0"
            }
          }
        },
        {
          "name": "mouthpiece",
          "from": [
            7.5,
            3.4,
            10.05
          ],
          "to": [
            8.5,
            4.4,
            11.55
          ],
          "rotation": {
            "angle": -45,
            "axis": "x",
            "origin": [
              8,
              2.5,
              9.25
            ]
          },
          "faces": {
            "north": {
              "uv": [
                9,
                1,
                10,
                2
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                7.5,
                1,
                9,
                2
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                9,
                0,
                10,
                1
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                7.5,
                1,
                9,
                2
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                7.5,
                0,
                9,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "down": {
              "uv": [
                7.5,
                0,
                9,
                1
              ],
              "rotation": 90,
              "texture": "#0"
            }
          }
        },
        {
          "name": "strap",
          "from": [
            7.75,
            2.4,
            10.25
          ],
          "to": [
            8.25,
            3.4,
            10.75
          ],
          "rotation": {
            "angle": -45,
            "axis": "x",
            "origin": [
              8,
              2.5,
              9.25
            ]
          },
          "faces": {
            "north": {
              "uv": [
                4,
                8,
                4.5,
                9
              ],
              "rotation": 270,
              "texture": "#0"
            },
            "east": {
              "uv": [
                4,
                8,
                4.5,
                9
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "south": {
              "uv": [
                4,
                8,
                4.5,
                9
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "west": {
              "uv": [
                4,
                8,
                4.5,
                9
              ],
              "rotation": 270,
              "texture": "#0"
            },
            "up": {
              "uv": [
                4,
                8,
                4.5,
                8.5
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                4,
                8,
                4.5,
                8.5
              ],
              "rotation": 180,
              "texture": "#0"
            }
          }
        },
        {
          "name": "strap",
          "from": [
            7.75,
            1.9,
            9.75
          ],
          "to": [
            8.25,
            2.4,
            10.25
          ],
          "rotation": {
            "angle": -45,
            "axis": "x",
            "origin": [
              8,
              2.5,
              9.25
            ]
          },
          "faces": {
            "north": {
              "uv": [
                3.5,
                9,
                4,
                9.5
              ],
              "rotation": 270,
              "texture": "#0"
            },
            "east": {
              "uv": [
                3.5,
                9,
                4,
                9.5
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "south": {
              "uv": [
                3.5,
                9,
                4,
                9.5
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "west": {
              "uv": [
                3.5,
                9,
                4,
                9.5
              ],
              "rotation": 270,
              "texture": "#0"
            },
            "up": {
              "uv": [
                3.5,
                9,
                4,
                9.5
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                3.5,
                9,
                4,
                9.5
              ],
              "rotation": 180,
              "texture": "#0"
            }
          }
        },
        {
          "name": "strap",
          "from": [
            7.75,
            1.4,
            9.25
          ],
          "to": [
            8.25,
            1.9,
            9.75
          ],
          "rotation": {
            "angle": -45,
            "axis": "x",
            "origin": [
              8,
              2.5,
              9.25
            ]
          },
          "faces": {
            "north": {
              "uv": [
                3,
                9.5,
                3.5,
                10
              ],
              "rotation": 270,
              "texture": "#0"
            },
            "east": {
              "uv": [
                3,
                9.5,
                3.5,
                10
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "south": {
              "uv": [
                3,
                9.5,
                3.5,
                10
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "west": {
              "uv": [
                3,
                9.5,
                3.5,
                10
              ],
              "rotation": 270,
              "texture": "#0"
            },
            "up": {
              "uv": [
                3,
                9.5,
                3.5,
                10
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                3,
                9.5,
                3.5,
                10
              ],
              "rotation": 180,
              "texture": "#0"
            }
          }
        },
        {
          "name": "strap",
          "from": [
            7.75,
            0.9,
            7.75
          ],
          "to": [
            8.25,
            1.4,
            9.25
          ],
          "rotation": {
            "angle": -45,
            "axis": "x",
            "origin": [
              8,
              2.5,
              9.25
            ]
          },
          "faces": {
            "north": {
              "uv": [
                1.5,
                10,
                2,
                10.5
              ],
              "rotation": 270,
              "texture": "#0"
            },
            "east": {
              "uv": [
                1.5,
                10,
                3,
                10.5
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "south": {
              "uv": [
                2.5,
                10,
                3,
                10.5
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "west": {
              "uv": [
                1.5,
                10,
                3,
                10.5
              ],
              "rotation": 270,
              "texture": "#0"
            },
            "up": {
              "uv": [
                2.5,
                10,
                3,
                10.5
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                2.5,
                10,
                3,
                10.5
              ],
              "rotation": 180,
              "texture": "#0"
            }
          }
        },
        {
          "name": "strap",
          "from": [
            7.75,
            1.4,
            7.25
          ],
          "to": [
            8.25,
            1.9,
            7.75
          ],
          "rotation": {
            "angle": -45,
            "axis": "x",
            "origin": [
              8,
              2.5,
              9.25
            ]
          },
          "faces": {
            "north": {
              "uv": [
                1,
                9.5,
                1.5,
                10
              ],
              "rotation": 270,
              "texture": "#0"
            },
            "east": {
              "uv": [
                1,
                9.5,
                1.5,
                10
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "south": {
              "uv": [
                1,
                9.5,
                1.5,
                10
              ],
              "rotation": 90,
              "texture": "#0"
            },
            "west": {
              "uv": [
                1,
                9.5,
                1.5,
                10
              ],
              "rotation": 270,
              "texture": "#0"
            },
            "up": {
              "uv": [
                1,
                9.5,
                1.5,
                10
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                1,
                9.5,
                1.5,
                10
              ],
              "rotation": 180,
              "texture": "#0"
            }
          }
        },
        {
          "name": "strap",
          "from": [
            7.75,
            1.9,
            6.75
          ],
          "to": [
            8.25,
            2.9,
            7.25
          ],
          "rotation": {
            "angle": -45,
            "axis": "x",
            "origin": [
              8,
              2.5,
              9.25
            ]
          },
          "faces": {
            "north": {
              "uv": [
                0.5,
                8.5,
                1,
                9.5
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0.5,
                8.5,
                1,
                9.5
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                0.5,
                8.5,
                1,
                9.5
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                0.5,
                8.5,
                1,
                9.5
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0.5,
                8.5,
                1,
                9
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                0.5,
                9,
                1,
                9.5
              ],
              "rotation": 180,
              "texture": "#0"
            }
          }
        },
        {
          "name": "strap",
          "from": [
            7.75,
            2.9,
            6.25
          ],
          "to": [
            8.25,
            4.15,
            6.75
          ],
          "rotation": {
            "angle": -45,
            "axis": "x",
            "origin": [
              8,
              2.5,
              9.25
            ]
          },
          "faces": {
            "north": {
              "uv": [
                0,
                7,
                0.5,
                8.5
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                7,
                0.5,
                8.5
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                0,
                7,
                0.5,
                8.5
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                0,
                7,
                0.5,
                8.5
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0,
                6.5,
                0.5,
                7
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                6.5,
                0.5,
                7
              ],
              "rotation": 180,
              "texture": "#0"
            }
          }
        }
      ],
      "display": {
        "thirdperson_righthand": {
          "rotation": [
            30,
            0,
            20
          ],
          "translation": [
            -3.5,
            8.25,
            5.75
          ],
          "scale": [
            1.9,
            1.9,
            1.9
          ]
        },
        "thirdperson_lefthand": {
          "rotation": [
            30,
            0,
            20
          ],
          "translation": [
            -3.5,
            8.25,
            5.75
          ],
          "scale": [
            1.9,
            1.9,
            1.9
          ]
        },
        "firstperson_righthand": {
          "rotation": [
            38,
            -7,
            6
          ],
          "translation": [
            6.25,
            8.75,
            2.75
          ],
          "scale": [
            2.15,
            2.15,
            2.15
          ]
        },
        "firstperson_lefthand": {
          "rotation": [
            38,
            -7,
            6
          ],
          "translation": [
            6.25,
            8.75,
            2.75
          ],
          "scale": [
            2.15,
            2.15,
            2.15
          ]
        },
        "ground": {
          "rotation": [
            0,
            0,
            90
          ],
          "translation": [
            -15.25,
            -1.25,
            0
          ],
          "scale": [
            3.06,
            3.06,
            3.06
          ]
        },
        "gui": {
          "rotation": [
            1,
            136,
            11
          ],
          "translation": [
            3,
            14.5,
            0
          ],
          "scale": [
            2.9,
            2.9,
            2.9
          ]
        },
        "head": {
          "rotation": [
            58,
            0,
            0
          ],
          "translation": [
            0,
            3.5,
            -1
          ],
          "scale": [
            2.7,
            2.7,
            2.7
          ]
        },
        "fixed": {
          "rotation": [
            0,
            -90,
            0
          ],
          "translation": [
            -0.75,
            15.5,
            -1.25
          ],
          "scale": [
            3.09,
            3.09,
            3.09
          ]
        }
      }
    },
    "dungeons_gear:item/totem_of_soul_protection": {
      "credit": "Made with Blockbench",
      "texture_size": [
        64,
        48
      ],
      "textures": {
        "0": "dungeons_gear:item/totem_of_soul_protection",
        "particle": "dungeons_gear:item/totem_of_soul_protection"
      },
      "elements": [
        {
          "name": "head",
          "from": [
            4.5,
            5,
            8
          ],
          "to": [
            10,
            10,
            11
          ],
          "faces": {
            "north": {
              "uv": [
                1.5,
                2,
                4.25,
                5.33333
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                2,
                1.5,
                5.33333
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                5.75,
                2,
                8.5,
                5.33333
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                4.25,
                2,
                5.75,
                5.33333
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                1.5,
                0,
                4.25,
                2
              ],
              "rotation": 180,
              "texture": "#0"
            },
            "down": {
              "uv": [
                4.25,
                0,
                7,
                2
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "torso",
          "from": [
            5.5,
            0,
            8
          ],
          "to": [
            9,
            5,
            10
          ],
          "faces": {
            "north": {
              "uv": [
                1,
                6.66667,
                2.75,
                10
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                6.66667,
                1,
                10
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                3.75,
                6.66667,
                5.5,
                10
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                2.75,
                6.66667,
                3.75,
                10
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                1,
                5.33333,
                2.75,
                6.66667
              ],
              "rotation": 180,
              "texture": "#0"
            },
            "down": {
              "uv": [
                2.75,
                5.33333,
                4.5,
                6.66667
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "shoulder",
          "from": [
            2.5,
            4.5,
            8.1
          ],
          "to": [
            5.5,
            8,
            11.1
          ],
          "faces": {
            "north": {
              "uv": [
                10,
                2,
                11.5,
                4.33333
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                8.5,
                2,
                10,
                4.33333
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                13,
                2,
                14.5,
                4.33333
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                11.5,
                2,
                13,
                4.33333
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                10,
                0,
                11.5,
                2
              ],
              "rotation": 180,
              "texture": "#0"
            },
            "down": {
              "uv": [
                11.5,
                0,
                13,
                2
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "shoulder",
          "from": [
            9,
            4.5,
            8.1
          ],
          "to": [
            12,
            8,
            11.1
          ],
          "faces": {
            "north": {
              "uv": [
                10,
                6.33333,
                11.5,
                8.66667
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                8.5,
                6.33333,
                10,
                8.66667
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                13,
                6.33333,
                14.5,
                8.66667
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                11.5,
                6.33333,
                13,
                8.66667
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                10,
                4.33333,
                11.5,
                6.33333
              ],
              "rotation": 180,
              "texture": "#0"
            },
            "down": {
              "uv": [
                11.5,
                4.33333,
                13,
                6.33333
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "hand",
          "from": [
            9,
            2.5,
            8.25
          ],
          "to": [
            11.5,
            4.5,
            9.75
          ],
          "faces": {
            "north": {
              "uv": [
                4,
                10.66667,
                5.25,
                12
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                3.5,
                10.66667,
                4,
                12
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                5.75,
                10.66667,
                7,
                12
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                11.5,
                6.33333,
                13,
                8.66667
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                10,
                4.33333,
                11.5,
                6.33333
              ],
              "rotation": 180,
              "texture": "#0"
            },
            "down": {
              "uv": [
                0.5,
                10,
                1.75,
                10.66667
              ],
              "rotation": 180,
              "texture": "#0"
            }
          }
        },
        {
          "name": "hand",
          "from": [
            3,
            2.5,
            8.25
          ],
          "to": [
            5.5,
            4.5,
            9.75
          ],
          "faces": {
            "north": {
              "uv": [
                0.5,
                10.66667,
                1.75,
                12
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                3.5,
                10.66667,
                4,
                12
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                2.25,
                10.66667,
                3.5,
                12
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                1.75,
                10.66667,
                2.25,
                12
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                10,
                4.33333,
                11.5,
                6.33333
              ],
              "rotation": 180,
              "texture": "#0"
            },
            "down": {
              "uv": [
                4,
                10,
                5.25,
                10.66667
              ],
              "rotation": 180,
              "texture": "#0"
            }
          }
        }
      ],
      "display": {
        "thirdperson_righthand": {
          "rotation": [
            0,
            135,
            0
          ],
          "translation": [
            -1.75,
            4,
            0
          ],
          "scale": [
            1.1,
            1.1,
            1.1
          ]
        },
        "thirdperson_lefthand": {
          "rotation": [
            0,
            135,
            0
          ],
          "translation": [
            -0.5,
            4,
            1.25
          ],
          "scale": [
            1.1,
            1.1,
            1.1
          ]
        },
        "firstperson_righthand": {
          "rotation": [
            0,
            118,
            0
          ],
          "translation": [
            2.75,
            6.25,
            -0.25
          ]
        },
        "firstperson_lefthand": {
          "rotation": [
            0,
            111,
            0
          ],
          "translation": [
            3.75,
            6.25,
            0.75
          ]
        },
        "ground": {
          "translation": [
            1,
            6.75,
            -2
          ],
          "scale": [
            1.5,
            1.5,
            1.5
          ]
        },
        "gui": {
          "rotation": [
            33,
            146.5,
            0
          ],
          "translation": [
            -2,
            2.75,
            0
          ],
          "scale": [
            1.39,
            1.39,
            1.39
          ]
        },
        "head": {
          "translation": [
            1.5,
            19.25,
            -4
          ],
          "scale": [
            2,
            2,
            2
          ]
        },
        "fixed": {
          "translation": [
            1.5,
            5.75,
            -3.25
          ],
          "scale": [
            1.85,
            1.85,
            1.85
          ]
        }
      }
    },
    "dungeons_gear:item/golem_kit": {
      "credit": "Made with Blockbench",
      "texture_size": [
        48,
        48
      ],
      "textures": {
        "0": "dungeons_gear:item/golem_kit",
        "particle": "dungeons_gear:item/golem_kit"
      },
      "elements": [
        {
          "name": "pumpkin",
          "from": [
            6,
            6.3,
            6
          ],
          "to": [
            9,
            9.3,
            9
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              14,
              14.3,
              14
            ]
          },
          "faces": {
            "north": {
              "uv": [
                0,
                0,
                5.33333,
                5.33333
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                5.33333,
                5.33333,
                10.66667
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                0,
                5.33333,
                5.33333,
                10.66667
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                0,
                5.33333,
                5.33333,
                10.66667
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                5.33333,
                5.33333,
                10.66667,
                10.66667
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                5.33333,
                5.33333,
                10.66667,
                10.66667
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "iron",
          "from": [
            3,
            3,
            6
          ],
          "to": [
            12,
            6,
            9
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              11,
              11,
              14
            ]
          },
          "faces": {
            "north": {
              "uv": [
                0,
                10.66667,
                16,
                16
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                0,
                10.66667,
                5.33333,
                16
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                0,
                10.66667,
                16,
                16
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                0,
                10.66667,
                5.33333,
                16
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                0,
                10.66667,
                16,
                16
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                0,
                10.66667,
                16,
                16
              ],
              "texture": "#0"
            }
          }
        },
        {
          "name": "iron",
          "from": [
            6,
            0,
            6
          ],
          "to": [
            9,
            3,
            9
          ],
          "rotation": {
            "angle": 0,
            "axis": "y",
            "origin": [
              14,
              8,
              14
            ]
          },
          "faces": {
            "north": {
              "uv": [
                5.33333,
                0,
                10.66667,
                5.33333
              ],
              "texture": "#0"
            },
            "east": {
              "uv": [
                5.33333,
                0,
                10.66667,
                5.33333
              ],
              "texture": "#0"
            },
            "south": {
              "uv": [
                5.33333,
                0,
                10.66667,
                5.33333
              ],
              "texture": "#0"
            },
            "west": {
              "uv": [
                5.33333,
                0,
                10.66667,
                5.33333
              ],
              "texture": "#0"
            },
            "up": {
              "uv": [
                10.66667,
                0,
                16,
                5.33333
              ],
              "texture": "#0"
            },
            "down": {
              "uv": [
                5.33333,
                0,
                10.66667,
                5.33333
              ],
              "texture": "#0"
            }
          }
        }
      ],
      "display": {
        "thirdperson_righthand": {
          "rotation": [
            0,
            132,
            0
          ],
          "translation": [
            -1.25,
            5.5,
            0
          ],
          "scale": [
            1.25,
            1.25,
            1.25
          ]
        },
        "thirdperson_lefthand": {
          "rotation": [
            0,
            132,
            0
          ],
          "translation": [
            -0.5,
            5.5,
            1
          ],
          "scale": [
            1.25,
            1.25,
            1.25
          ]
        },
        "firstperson_righthand": {
          "rotation": [
            27,
            128,
            -18
          ],
          "translation": [
            0,
            5.5,
            0
          ]
        },
        "firstperson_lefthand": {
          "rotation": [
            27,
            128,
            -18
          ],
          "translation": [
            0.25,
            5.75,
            1
          ]
        },
        "ground": {
          "rotation": [
            90,
            0,
            0
          ],
          "translation": [
            0.5,
            -2.5,
            5
          ],
          "scale": [
            1.5,
            1.5,
            1.5
          ]
        },
        "gui": {
          "rotation": [
            -2,
            154,
            43.5
          ],
          "translation": [
            3.25,
            4.5,
            0
          ],
          "scale": [
            1.67,
            1.67,
            1.67
          ]
        },
        "head": {
          "rotation": [
            34,
            0,
            0
          ],
          "translation": [
            0.5,
            11.5,
            -1.75
          ],
          "scale": [
            1.3,
            1.3,
            1.3
          ]
        },
        "fixed": {
          "translation": [
            1,
            6.25,
            0
          ],
          "scale": [
            1.85,
            1.85,
            1.85
          ]
        }
      }
    },
    "majruszsdifficulty:item/pillager_treasure_bag": {
      "parent": "item/generated",
      "textures": {
        "layer0": "majruszsdifficulty:item/pillager_treasure_bag"
      }
    },
    "enigmaticlegacy:item/twisted_potion": {
      "parent": "item/generated",
      "textures": {
        "layer0": "enigmaticlegacy:item/twisted_potion"
      }
    },
    "cnb:item/cinder_sword": {
      "parent": "item/handheld",
      "textures": {
        "layer0": "cnb:items/cinder_sword"
      }
    },
    "nutritionalbalance:item/lunchbox": {
      "parent": "builtin/entity",
      "textures": {
        "layer0": "nutritionalbalance:item/lunchbox",
        "particle": "minecraft:item/pumpkin_seeds"
      },
      "display": {
        "gui": {
          "rotation": [
            0,
            0,
            0
          ],
          "translation": [
            0,
            0,
            0
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "ground": {
          "translation": [
            0,
            2,
            0
          ],
          "scale": [
            0.5,
            0.5,
            0.5
          ]
        },
        "thirdperson_righthand": {
          "rotation": [
            90,
            90,
            0
          ],
          "translation": [
            0,
            -2,
            -4
          ],
          "scale": [
            0.6,
            0.6,
            0.6
          ]
        },
        "thirdperson_lefthand": {
          "rotation": [
            90,
            -90,
            0
          ],
          "translation": [
            0,
            -2,
            -4
          ],
          "scale": [
            0.6,
            0.6,
            0.6
          ]
        },
        "firstperson_righthand": {
          "rotation": [
            0,
            -90,
            25
          ],
          "translation": [
            1.13,
            3.2,
            1.13
          ],
          "scale": [
            0.34,
            0.34,
            0.34
          ]
        },
        "firstperson_lefthand": {
          "rotation": [
            0,
            90,
            -25
          ],
          "translation": [
            1.13,
            3.2,
            1.13
          ],
          "scale": [
            0.34,
            0.34,
            0.34
          ]
        },
        "fixed": {
          "rotation": [
            0,
            180,
            0
          ],
          "scale": [
            1,
            1,
            1
          ]
        }
      }
    },
    "forge:item/default": {
      "gui_light": "front",
      "display": {
        "ground": {
          "rotation": [
            0,
            0,
            0
          ],
          "translation": [
            0,
            2,
            0
          ],
          "scale": [
            0.5,
            0.5,
            0.5
          ]
        },
        "head": {
          "rotation": [
            0,
            180,
            0
          ],
          "translation": [
            0,
            13,
            7
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "thirdperson_righthand": {
          "rotation": [
            0,
            0,
            0
          ],
          "translation": [
            0,
            3,
            1
          ],
          "scale": [
            0.55,
            0.55,
            0.55
          ]
        },
        "firstperson_righthand": {
          "rotation": [
            0,
            -90,
            25
          ],
          "translation": [
            1.13,
            3.2,
            1.13
          ],
          "scale": [
            0.68,
            0.68,
            0.68
          ]
        },
        "fixed": {
          "rotation": [
            0,
            180,
            0
          ],
          "scale": [
            1,
            1,
            1
          ]
        }
      }
    },
    "forge:item/bucket": {
      "parent": "forge:item/default",
      "textures": {
        "base": "item/bucket",
        "fluid": "forge:item/mask/bucket_fluid"
      }
    },
    "forge:item/bucket_drip": {
      "parent": "forge:item/default",
      "textures": {
        "base": "item/bucket",
        "fluid": "forge:item/mask/bucket_fluid_drip"
      }
    }
  },
  "textures": {
    "dungeons_gear:item/light_feather": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAABgmlDQ1BJQ0MgUHJvZmlsZQAAKM+VkU0oRFEcxX8GjTSSzEKS3mJYESFZaogUpTFqBgvvvTFDzXum90Y2lspWWfjY+FrYWLO1sFVK+ShZWVoRG+n53zdqJjXKrdv9de49p3vPhcBB1rTcqm6w7LwTG41qieSMFnwmSCthGujSTTc3MTUSp+z4uKVCrTedKov/jbrUgmtChSY8aOacvPC8cP9qPqd4RzhsLuop4VPhDkcuKHyvdKPAL4ozPgdUZtiJx4aEw8JapoSNEjYXHUu4TziSsmzJDyQKnFK8ptjKrpg/91QvDC3Y01NKl9nCKGNMMImGwQpLZMnTKastiktM9qNl/M2+f1JchriWMMUxzDIWuu9H/cHvbt10b08hKRSF6ifPe2uD4BZ8bXre56HnfR1B5SNc2EX/8gEMvIu+WdQi+1C/DmeXRc3YhvMNaHrI6Y7uS5UyA+k0vJ7INyWh8RpqZwu9/exzfAdx6Wr8Cnb3oD0j2XNl3l1T2tufZ/z+iH4DuKNyw2l2ZuAAAAAJcEhZcwAACxMAAAsTAQCanBgAAADdSURBVFhH7dRBCsIwEAXQxL3gJTyGG6/gHeoBCt7FS0hxrxtv40ppQXATZ9IfE1BISUhcOA/STFPxT9tQJYT4expzvosxqLyVjv7/DHM6Dv4WfsUckdfAiYKfqBNlNWDWKLgJHhPvOpS+B+ju3w0QfaDDYqzVjcYm/v5ZUgMUbd+5PttT/ySIXavVANP7Xqnl3NauEU3GqgAOd4bHgIoa4g3JozTkme7YofLwk3KQ8xGOy+VxWLtrbaiDS3WE4VjKNvlDxOH9vbc7nGG5Dg5vtk3dxx36abgQQpSl1AsvaZ4aO0VcbgAAAABJRU5ErkJggg==",
    "dungeons_gear:item/moon_dagger": "data:image/png;base64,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",
    "dungeons_gear:item/hunting_bow": "data:image/png;base64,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",
    "dungeons_gear:item/boots_of_swiftness": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABMAAAATCAYAAAByUDbMAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADr8AAA6/ATgFUyQAAAF0SURBVDhPY/z//z8DCKzfdRDMkJIQB/OfvXjJEOhmz2gRsvC/qIQqw+sXt8HiJ9bEM4LUIqsDAZBaJjALCECcly9fMZy/eJnh+KlzUFEGBpBBh1fFMdw41AwVgQCQGpBakB6QXpAY3DAQyIgNZRQXF2OQl5OGKwABNk4BKAsCQHIgNSC1ID1QYQa4N3EB35xjYAUgb4JcuXmKFVwzOmD0yT4KNw2kwdDWnOHJ7XdQEYQhMIDMB7FBYQjmAAGjefACuGGfX79iUNK1BiuCAZAYr6gYlAfhI4OrB0sRhsmoeaH4k5tPksHFjBnM3nPqL8PXT8/BbFzg8c2tcMNYpHXDUGwDucLWjgXMPvPyDwMzmhyyS9FdSTACQOkMygQD5DBCByhJg1IweA1DSWfEAPR0BwOgxIySzmAAPZYIAVDsgiIGa2zCshAM3D45D8qCgBun52CNUaLDjJlLHYzxgSGWNLjEeRlkVIXANAz8/XYTjHEDBgYAwrmdmXlWToMAAAAASUVORK5CYII=",
    "dungeons_gear:item/gong_of_weakening": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAQCAYAAABQrvyxAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADr8AAA6/ATgFUyQAAALJSURBVEhLrVZNa1NBFJ33wI+qbYmBYBEU0yb4AwQRFKEiiKBuS5VushTcd6MghSLuBJfZFC3d6kJcFcSN+gOMJFFRkUpAX2yt9QN5em7eCScvL5qXeGAydyZz555zZ97MeGEYujgeLK9a59qbhrXr9aqbmiq60vyMZx3/QHlxJaQPMHEwZ/XZ2eku//xk3mIFQeCCT0Ff8ys6BJD43TtL1o7jwETe6sXy1cRA86Xr5v927ZW147h4ac5qFZLZmwmbQdPsP1wGFwDySvz1+5eR1cKh/ZOR1RISFwHySpz+I7tGrd6Xaa0CACEU4XleO4MDC1DyDHzyyGnbAtwK5ZXbRoZEVISS/xA03NbXDbNJXkF/FXHrwlj4rvnL3Xy0mVqAjx/udZAHcRQQWn38sF2XZi672fNzXSuj0KxjxUCWhaIgEGBMIDO6043t3hG10sFH9kFQkbSHOYZZxRhkXrOftF0ICKIIAPMh9qlcLszu2e7GR7ZF/6SDr9lHlpX88XNHXe5wJmq1gmIVmEVsLZ407FPymFNXjN8R+3QVBoWPPU6oDfKFQsEVC8UOERjDTMKmj2YXUOJq6zj6fvzyw33e+ml2WvjMIKB2tVZ1tVrNagXGcKvoCiR9sL2g/seyWTfUForqLjReBG3ylad1qwFdJVxQvKTi0GNXbSC+WkOtAAkhCI7K6RNnrA1ABEp2PGttHJ3Pnj9J/EjZx28BwJxKnv+xj7GDjW9uffO72Wnh4yznDYulRUZVBMExBM9xFN6wzKyKINjH7cN7ZKFSSX32Kzq2ELK4cOOaW76/ZCJQEAg1Mt8r+wQyCxEo+HBBmgVAf5L/lXvr3iCXGNB+SsSfAgiKgMyYBoag+MMODzi9T/TkwRzqz+xHzaHQ8ZiDCNRJFxmAwDg5er1K+Qr9mz/wv8gDHQIICAFRkOExCbvfwPQHOEca//7h3G+fiLPWRg8jFQAAAABJRU5ErkJggg==",
    "dungeons_gear:item/iron_hide_amulet": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAgCAYAAABU1PscAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsAAAA7AAWrWiQkAAASDSURBVFhHzZh/aFVlGMe/d44oJbeZOqXILpNZoSvNCBYRWn+Vt18SyKg/IugfwRgEaeCGcyFBJS4kCEfR1u2PzGlXA6kmEiyCNdmdbLhca5FsJeLdYgZCu73f55zn3HdnZ/ecu+2uPvD6vO977s59fr7vc4393NeXhSF9IY2eS5exZcN6kUHoM0qlZnONOwNaPz8t8tDbe2Mf4ZS8983BfbL3TvUhkbom16v7Y6/XN2Yn/8q4O8Cy28tx5PCBmLsMRQx4YsfzsigvKxcZhcx4Rj5PSb473YEPWr/A8K9D2NHxIl7Ds7JvDMEnOIkufCzr2s7nMPDwEJCaALYuw/Z9jgO2P/4YOs9/L/Pqex8UJ8gihFJ6nozES9D60h6ZD/f1I3XuW6xdcye2PvSA7CmpM19jXdlqGTVbatDcewLrhqckgn5E+fc+xMAv3ajASmdzeQkwdpszN1Dx3Xt2i7JGYufOXRI5RiZKJEr5Dz1J5VtaWmTTpvunXneWY2T8T0caI7HtBWPx8RlpZysvVN0KXL3pzPv+BlbdItPa2kdEzhXjDicd5ovWRfyeKpFMG1GeHqfya5Z4SgtcB8CI3LhhDIxICT3HCDBtFKYORxD+Z+metPy9RoA1YBeqQGVNvs8wwtDV9aM7c9CILF2aS7N8lKjnmPN+RseuzBh+NJ0UjYAULb3vct/yze7MonvSK1zFb1AYEgGinlXvUll7T4caoevE00/JWmEESC1eESmM/QP0TzpS68CChXu05WhWC7gQPBf5T5v5MpDsBDa5aWCUHvimK6f8xJQjDXfdvQEVFZW4kB4UefbcD3IPRD1GvRSaL9PeY1LDg0a8VekMzjkeNfVQd4c8prLHjh3xxlcd7ZEvMZJL0gXket1ITgkW76hJHQ6b5LXpn5sjsS8//Sx74N3Dks82WgN+gva51/hGPc73XJI1T5Crf4zKnLA9YLug0oZ7xL9PVlWuDb2RvSKmEjoIlbT3dKjy9h6xeyJCxXToWqX/GfHv28/yITcxYWvgPxKDIuAnse1JOYJPnTVFa+Ap9P7BvTJfiAYxDM8AG/XqbClkE990P2AMiK9eid9+v+buAnaDmErJNBB9RhnUIIYRaIDCozWoFwpDG7uG/Q0iyfCQEwG+L8qR3ZZMynvWb9zo7gRTytC1tWfQu2ICz5Tlwsh0Cvqy1JkrkjbiecOr7c1oGp+SsGsRE3qSBDWIfEc+9HJkaplWMS+lmm9siYFB74sJ0yXoy5jzmZPH5bNUPgi7QYxSS4qdotPullmY8YtsNvRl/oIj6gT9RbYkdtPkdEo8yd8PeqKFoZ9TmUgk0NzckPcYjWWzBbcfoZxoS8rdshgGFOUm1kjO5QAghfRlRTFAWegGMYiiGBCl+KIQ5T1FjcBiUFQD5loDhfxdUYt4vjUQpSf6X0ZADdcGMR+LVgM828OGEq9yipcNYhhFNUA9yUsp6iiUot3E9fsb8XJdnaztptCeK7qnnidNB5uknTbd6OK3EpcvXvT+w5jYDWI+gn4P/GcGUC5Eg5jfAOBfOBNgzXk2OCIAAAAASUVORK5CYII=",
    "dungeons_gear:item/fighters_binding": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABhWlDQ1BJQ0MgcHJvZmlsZQAAKJF9kTtIw1AUhv+mSkVaHOyg4pChOlnwhThKFYtgobQVWnUwuekLmjQkKS6OgmvBwcdi1cHFWVcHV0EQfIA4OTopukiJ5yaFFjEeuNyP/57/595zAaFRYarZNQ6ommWk4jExm1sVA68IYBA+hDAhMVNPpBcz8Kyve+qkuovyLO++Pyuk5E0G+ETiOaYbFvEG8cympXPeJw6zkqQQnxOPGXRB4keuyy6/cS46LPDMsJFJzROHicViB8sdzEqGSjxNHFFUjfKFrMsK5y3OaqXGWvfkLwzmtZU012kNI44lJJCECBk1lFGBhSjtGikmUnQe8/APOf4kuWRylcHIsYAqVEiOH/wPfs/WLExNuknBGND9YtsfI0BgF2jWbfv72LabJ4D/GbjS2v5qA5j9JL3e1iJHQN82cHHd1uQ94HIHGHjSJUNyJD8toVAA3s/om3JA/y3Qu+bOrXWO0wcgQ7NavgEODoHRImWve7y7p3Nu//a05vcDd39yqX8SoRgAAAAGYktHRACxAIMA8f0t/YgAAAAJcEhZcwAACxMAAAsTAQCanBgAAAAHdElNRQfkBxkXIza2SmA8AAABDElEQVQ4y+2SMUsDQRCFv/MSuAPRDZh4Fi6IYGEjiNYBG7GwNr8j+QE2afIT8g9iaRpJI1pb2ViIgqQ5ggrJFfF07xiLI3tGJApWgq+b92be7GMH/jycz8RB7UgW9DIAUX/AWefEmWnQoCyT4qa2B8B67xKA+/0qAJudcztwwZhnJDfYWVJSfSoCcOsbRgoWh5k4UuCGsE2mX60YSiFc82YN5ibDABqPSgLdqEU3alFJYA3P6rthkVOGzgNjG8s59JXMyvhqwCR5HWGmIhQ2XvIXxL7LYD5Gu9nWfhpTfvQokdqeHilbuNx94KZQDwIR0xYxbakHgXz3jYWvyMbq8e+Oo6mVNLUS/vEjvAMCoFDi1cdE7gAAAABJRU5ErkJggg==",
    "dungeons_gear:item/armor/spelunker_chestplate": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABgmlDQ1BJQ0MgUHJvZmlsZQAAKM+VkUsoRFEcxn/Gc0QWZiFZ3MWwooSw1BApSmPUDBbuvWOGmntnundkY6lslYXHxmthY83WwlYp5VGysrQiNtL1P3fUTGqUU6fz6zvn+zrnOxA4yJiWW9UNlp13omMRLZ6Y1WqfCVJDiAGCuunmJqdHY5QdH7dUqPWmS2Xxv9GYXHRNqNCEh8yckxdeEO5fzecU7wiHzCU9KXwq3OnIBYXvlW4U+EVx2ueAygw5seiwcEhYS5ewUcLmkmMJ9wmHk5Yt+YF4gZOK1xRbmRXz557qhQ2L9sy00mW2McY4k0yhYbDCMhnydMlqi+ISlf1IGX+r758SlyGuZUxxjJDFQvf9qD/43a2b6u0pJDVEoPrJ897aoXYLvjY97/PQ876OoPIRLuyiP3sAg++ibxa18D40rcPZZVEztuF8A1oecrqj+1KlzEAqBa8n8k0JaL6G+rlCbz/7HN9BTLqauILdPehIS/Z8mXfXlfb25xm/PyLfgbFyrRIjJGAAAAAJcEhZcwAACxMAAAsTAQCanBgAAAErSURBVDhPYxhwwAgi/v//D+YgA0ZGsBQc4FIDVqVqaIshe/v8YRQTcKlhgrIZrBjOwzEIzAvj/c/JyQnGIDY2NSAANwAEhDggGKYgICUPjEEAJAaTRwZgA2Aa3v0AU3BF1y5dB2MQgInB1MD0YASiuLg4mBOt/I1hH5sTWMzp1z6GpXe5wOyXL1/CwwYUiGAXIIf458+foSwGhufXT4AxDCDLwfSghAEycLH+weAcngjGIDYuwAKl4cDAOZRBQVGSIXHRfAZJTYj/A48zMQSnJzI8uP8czEcGcBfAnPTm6X14wCEDkBhIDh3g9AIIXD++A4zRAXKYYRggIq3IoKWnCWbPCGAHYxAAiYHkkDWDAIoBIMljmxcywvx6+fF/MAYBkBhIDsyhHmBgAAC7uHE0fPyzvgAAAABJRU5ErkJggg==",
    "dungeons_gear:item/armor/spelunker_helmet": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABgmlDQ1BJQ0MgUHJvZmlsZQAAKM+VkUsoRFEcxn/Gc0QWZiFZ3MWwooSw1BApSmPUDBbuvWOGmntnundkY6lslYXHxmthY83WwlYp5VGysrQiNtL1P3fUTGqUU6fz6zvn+zrnOxA4yJiWW9UNlp13omMRLZ6Y1WqfCVJDiAGCuunmJqdHY5QdH7dUqPWmS2Xxv9GYXHRNqNCEh8yckxdeEO5fzecU7wiHzCU9KXwq3OnIBYXvlW4U+EVx2ueAygw5seiwcEhYS5ewUcLmkmMJ9wmHk5Yt+YF4gZOK1xRbmRXz557qhQ2L9sy00mW2McY4k0yhYbDCMhnydMlqi+ISlf1IGX+r758SlyGuZUxxjJDFQvf9qD/43a2b6u0pJDVEoPrJ897aoXYLvjY97/PQ876OoPIRLuyiP3sAg++ibxa18D40rcPZZVEztuF8A1oecrqj+1KlzEAqBa8n8k0JaL6G+rlCbz/7HN9BTLqauILdPehIS/Z8mXfXlfb25xm/PyLfgbFyrRIjJGAAAAAJcEhZcwAACxMAAAsTAQCanBgAAADMSURBVDhPYxic4P///3AaxsYFmKA0XDGy5idPnvzv7e0FMhFyIIwM4AZgAy9fvoSycAO4AYyMjFAWaQCvC449fMdw/xteJahhgAwidDn/37x6heHOtUtgNlQYA6C4O1yHA65QipeF4ZdnE9gArYdrGJ59/gMWf/vtH8Oee7/g+uAMkGaQJhhY8YAXyoKACIXPUBYDw+WXv+CGoBhw6K0glIcfaHO+RXEFHIAMcVFiAwYHarzDMEgOhKHKwQDTFBwAZAAMkBvlgxIwMAAArvV1P4YjCCQAAAAASUVORK5CYII=",
    "dungeons_gear:item/corrupted_seeds": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADgAAAAkCAYAAADckvn+AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADr8AAA6/ATgFUyQAAAOgSURBVGhD3Zi/axRBFMf3TtRgjEFJEzXINVamC4ISsDCgkaQw+A+I3dlooSBanr/SWBkrSSVYyDVGRRAkRGxMI1oKwSSaRpTEH0QlnPm+u+/6Mre3u/PWu0g+MJmZtzO789335u3kcoeOnqsEq3Tu6Aq2busIfv74iq60CW2axaVPUu/seSj1/Nu+YHPb9uD38jfpo01o0+w9MC31o/F3OdSDI1crT8qX69pZEYEQt6u7EHxfrC4aQBRsQNvbO7uk/rwwIyIhkOJIlCB9HWAMRH6ZG65Zqi8Zwg4PnA9fOvoQjGe9fHbLW3Tu+MlSBUKw4DTQsxCKOR/n3qzxXBLui2jv7F59gQtSQxAjg9DGMb4i8/gTJQ431YUwXLVX04oDcWP5HIhBAbBRnAURqPebK4hou7sn3fBLQoukRygK5fWr+zkU9nndHKI6uUSJ0yBkNL4h6rK7p1f2Gdr/MrkQ8WBacYBjtNct4uh13o+JBAmGSQY17LxOuw91IWrBN0Rd9MIZkrChDdEUb0EEWtD70OJBzqGgKAHMsLzGsT6YBWqvWzzIOTqZUACSCQr7vIaxYvBg3ZNM6d7jWqsxw/uXzInHLJBzrAI5BwKvF8/UrPVcGrubSWDeTTAQ4HoJNLJbwrOV5OEFHLsaCY0ShrE8k9JzPkJb+VLCJKNFonbbKDizolAcwIHZFYlai2Bf26171pc89hzOoijch6jdNgrHsWiwYC5atwH7ugD+y9RMJMmgAaFIxTg6sd8IPc4CEhPnF2/cbG6SwR+Kw4cV7ThxAOOwSBTCeUkFc/icViAetD4MyQdzWVuAh5LI/B3M8jaziMPcsfKdWi+eQjBvEhn+JmMlq8DewWvBvsKmmmUt72dWwmtnB2xeXOPB0YlJqdNwceiI1FvaOoJfy38P3r6kCVFgDVP5TGTBFQfBccVlanJFyuxstY2aRduthCGKh5ceTIgxDVdODYXiohaeBOdafobwQT4T7gKxeBRNlC0LlpdiQQQePPFcOhuR8Cyq9xJC1Q1X16bHu/swCYz3nWMl8jMRl02ZPUH/yHTwotxX61VpFHqNBLVkD2KhLhTi1pqn43ukxjGP0DtuWS9MH3p6DjVE+vzq7Hq96R7EA+kB7Yk4KA4cO/1B6iii7ktxmM97NBMJUSwSi4hbrCbtwvizn+vhVggjuQu3++tClHvLJekFcB7GRd0jav5ocaqpIZqrVDKdtf97wu/gRmWDCwyCP8A80aaUTdKhAAAAAElFTkSuQmCC",
    "dungeons_gear:item/armor/mercenary_helmet": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABgmlDQ1BJQ0MgUHJvZmlsZQAAKM+VkUsoRFEcxn8u8mhkYZQk3QVWlJAsNUSK0hg1Hgv33jFDzb0z3TuysVS2ysJj47WwsWZrYauU8ihZWVoRG+n6nztqJjXKqdP59Z3zfZ3zHdAO0pbtVXSD7eTc6GhEj8/M6lXPVNNKIxo1huVlJ6ZGYpQcH7eUqfWmS2Xxv1GXWPQsKNOFB62smxNeEO5fzWUV7wiHrSUjIXwq3OnKBYXvlW7m+UVxKmBNZYbdWHRIOCysp4rYLGJrybWF+4TbErYj+Vo8zwnFa4rt9Ir1c0/1wtCiMz2ldJktjDLGBJPomKywTJocXbI6onhEZT9Swt8c+CfFZYprGUscw2SwMQI/6g9+d+sle3vySaEIVD75/ls7VG3B16bvfx76/tcRlD/ChVPwZw5g4F30zYLWtg/163B2WdDMbTjfgKaHrOEagVQuU0sm4fVEvmkGGq6hdi7f288+x3cQk67Gr2B3DzpSkj1f4t3Vxb39eSboj8g3OapykNYR7acAAAAJcEhZcwAACxMAAAsTAQCanBgAAACpSURBVDhP7ZAxDsMgDEVNz8BCNjZmuBkTUkZWrsCY47CzZYRbUBmhpAQiRV269EnI30bfYMPPIS1OKaU0dUJIbxkaKKVG1wchhM7TJWjWWle97zus6wo5Z/DeA+e81q21EGM8fK8Wv2baAF+/MqsN4AjbthXGWD1ISunI8U4I0e1o+gNKaY3LsoCUsuo7pg2MMU2dOOea6hka4Kx3O3i8h+ucCNZm9T8Ab+CORqhL9O7iAAAAAElFTkSuQmCC",
    "dungeons_gear:item/armor/mercenary_chestplate": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABgmlDQ1BJQ0MgUHJvZmlsZQAAKM+VkUsoRFEcxn8u8mhkYZQk3QVWlJAsNUSK0hg1Hgv33jFDzb0z3TuysVS2ysJj47WwsWZrYauU8ihZWVoRG+n6nztqJjXKqdP59Z3zfZ3zHdAO0pbtVXSD7eTc6GhEj8/M6lXPVNNKIxo1huVlJ6ZGYpQcH7eUqfWmS2Xxv1GXWPQsKNOFB62smxNeEO5fzWUV7wiHrSUjIXwq3OnKBYXvlW7m+UVxKmBNZYbdWHRIOCysp4rYLGJrybWF+4TbErYj+Vo8zwnFa4rt9Ir1c0/1wtCiMz2ldJktjDLGBJPomKywTJocXbI6onhEZT9Swt8c+CfFZYprGUscw2SwMQI/6g9+d+sle3vySaEIVD75/ls7VG3B16bvfx76/tcRlD/ChVPwZw5g4F30zYLWtg/163B2WdDMbTjfgKaHrOEagVQuU0sm4fVEvmkGGq6hdi7f288+x3cQk67Gr2B3DzpSkj1f4t3Vxb39eSboj8g3OapykNYR7acAAAAJcEhZcwAACxMAAAsTAQCanBgAAAFOSURBVDhPpZK9SsRAEMdnRUSrCH6gjRYJBCwOktwb2BksUmmT3lcIQjrfwTak0SpVBAW7lJcEgggB0whyYlLYCdesN5ONJl4O1PvBMP8ZdmZnJ4GF4ZwLVet2/BvYXwt+siT8v5mZQFEUSlwZBQyvOUM9OmH8NJZREpIkkY/jmPU2iKIIdi52YfRW54bbAK/nY8iyrE5McRyHGsx9wt3xLRWioUaqqvqyhmXhe8FbCXGz67rk29AEjNFTOwwGA6G62twoYH/yAkVRUFHvBJ7nkdc0jXyapuSRh/GqUDVzd1CWJRWioW64f/5gaCL8bmAYBkdD3S5oaHLtcwh9RtyBruvctm3I8xxWkkt42jyCMAzpkGmaoFQ3MNHPQFVV8H0fkiSpa9sN6PSU9fIRR4UgCCi2LAsO99bgfeuAYmSmQRtZlrt/l6DZfAPWLgjAJ42QnMABImaiAAAAAElFTkSuQmCC",
    "dungeons_gear:item/death_cap_mushroom": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAYCAYAAADzoH0MAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsIAAA7CARUoSoAAAAE4SURBVDhPYzxmsOu/4l5XhvvOuxmQwZIL26AsVDD1fz8jlAkGLCDiTdApBl5+fgaZWGWGJ4vvMnz++BEsKZdyCkzDwKM5ZlAWAjBBaQY+VV6GTydeQXnEA7gB5AImkP9B4NPtz2Assg7TmfgAOBChbBRAbCAyrpVf9d+p1olhX/M+qBB+EPQgFMUApvefvjKsLd3MAKJhGGQgMh8ZowPGHoZ+rF6AgeQ5sQxzUxZDeQwMxf8LUF3wg4GXAYaNaw3gbBiemrIBRQ4dMFYw9GB1wSeGJwx8DDJQHgK0/y9GDcSOFCusBpTPPoqiEBdgEhHgYMCGiQVMksICDOoK0igYJEYsACflT5+/ouDnbz+AJYkBTCDF6JgUwPj/PyIMO1Ot4RyiAxFKkw0oNgDFC+SAgffCQBvAwAAAK7iTasBTPmwAAAAASUVORK5CYII=",
    "dungeons_gear:item/armor/archers_helmet": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABgmlDQ1BJQ0MgUHJvZmlsZQAAKM+VkTlIA0EYhT/jLYqFW4hYbKFWKqIilhLFIChIjOBVuLsxUchuwm7ExlKwDVh4NF6FjbW2FraCIHiAWFlaKdqIrP9shAQhggPDfLyZ95h5A6GDlGV7FT1gO1k3GgnrM7NzevUztVSh0Y1mWF5mYmo0RsnxcUuZWm+6VBb/Gw3xJc+CMl14yMq4WeFF4YG1bEbxjrBmLRtx4VPhTlcuKHyvdDPPL4qTAYdUpubGosPCmrCeLGKziK1l1xbuF26L247kh2byHFe8rthOrVo/91QvrF9ypqeULrOVCGNMMImOySorpMjSJasjikdU9sMl/C2Bf1JcprhWsMQxQhobI/Cj/uB3t16irzefVB+Gyifff2uH6i34yvn+56Hvfx1B+SNcOAV/+gAG30XPFbS2fWjcgLPLgmZuw/kmND9kDNcIpHKZoUQCXk/km2ah6Rrq5vO9/exzfAcx6Wr8Cnb3oCMp2Qsl3l1T3NufZ4L+CH8Dhplyr7QPiRsAAAAJcEhZcwAACxMAAAsTAQCanBgAAAC+SURBVDhPYxj6gBFKg4GXsuB/KBMn2Hb3PYoeOAekWUNSkEGGl51BiJMVKooA777/Znjy+SfDjefvUQxhAhEgzS5qEnDNICwoLIxhEEj+w48/UB4EgA0AgT23XoAxDBy8/hBs66qLj8E0LgA2AOQkZGfNOHEPTPfehgQJyOnIhiMDuAvQwfK73xnevHnDcP4bB5iNC2A14DGXDJSFACCDQC5BBxgGXHr1BWwz2QAUI1bSvBjpASSGTXwUMDAAAD9AT7aEKKgAAAAAAElFTkSuQmCC",
    "dungeons_gear:item/armor/archers_chestplate": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABgmlDQ1BJQ0MgUHJvZmlsZQAAKM+VkTlIA0EYhT/jLYqFW4hYbKFWKqIilhLFIChIjOBVuLsxUchuwm7ExlKwDVh4NF6FjbW2FraCIHiAWFlaKdqIrP9shAQhggPDfLyZ95h5A6GDlGV7FT1gO1k3GgnrM7NzevUztVSh0Y1mWF5mYmo0RsnxcUuZWm+6VBb/Gw3xJc+CMl14yMq4WeFF4YG1bEbxjrBmLRtx4VPhTlcuKHyvdDPPL4qTAYdUpubGosPCmrCeLGKziK1l1xbuF26L247kh2byHFe8rthOrVo/91QvrF9ypqeULrOVCGNMMImOySorpMjSJasjikdU9sMl/C2Bf1JcprhWsMQxQhobI/Cj/uB3t16irzefVB+Gyifff2uH6i34yvn+56Hvfx1B+SNcOAV/+gAG30XPFbS2fWjcgLPLgmZuw/kmND9kDNcIpHKZoUQCXk/km2ah6Rrq5vO9/exzfAcx6Wr8Cnb3oCMp2Qsl3l1T3NufZ4L+CH8Dhplyr7QPiRsAAAAJcEhZcwAACxMAAAsTAQCanBgAAAF2SURBVDhPpZI/S8NQFMVvRFBEJYEGWgiIFEQdHDqUioOLk7OLX8AhkNlF3F1c8iEKwbXBwcXBPwTp4FJRiggRCwk8sQ4KyjPnmleTtE79wW3eu73n5L77QuOipU8miiJZKpUojmPyPI/a7Tbna7Ua2bZNvu9TvV4n0zQHugn8bFcNiQiCgMV4FlFivEDVI88GYGupzAVK3Do+oM6px4E1UC9ArYJbgdtyxSBrboqTYf+T12f3Pd5DgNzmygJ1wx6v714E+V2hsYHrutyOEIJmr5pUtcp03nnKGSrx+/ouGYbBecdxfg2kZD2zYc3LnTWLTbJAfHIb0kX4NhiglshHGjQWzXSX5/oxGm2ggBEM9OnJNJPn9eOLDSBUDG4hC4bWutn7i6bITf5f0IFu6BIhxT7OxSED4hznM8cFQx2sznzTYaNC9HBEiZADIIf/igzNAKibKKJuYeQMsq2hCMUIBb4FkBWD/C6heEZ0ky7p8rk/VD8mRD9OKr6rEpWEcQAAAABJRU5ErkJggg==",
    "dungeons_gear:item/armor/ember_robes_helmet": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABg2lDQ1BJQ0MgUHJvZmlsZQAAKM+VkUsoRFEcxn8ziORRzEKi7gIrU0Ky1BApSmPUDBbuvWOGmntnundkY6lslYXHxmthY83WwlYp5VGysrQiNtL1P3fUTGqUU6fz6zvn+zrnOxA8yJiWW9kDlp13omMRLZ6Y1aqfqaGdJhpo1U03Nzk9GqPs+LgloNabsMrif6M+ueiaENCEh8yckxdeEB5YzecU7wiHzCU9KXwq3O3IBYXvlW4U+EVx2uegygw5seiwcEhYS5ewUcLmkmMJ9wt3JC1b8oPxAicVrym2Mivmzz3VC+sW7ZlppctsY4xxJplCw2CFZTLkCctqi+ISlf1IGX+r758SlyGuZUxxjJDFQvf9qD/43a2b6ustJNVFoOrJ8946oXoLvjY97/PQ876OoOIRLuyiP3sAg++ibxa1jn1oXIezy6JmbMP5BrQ85HRH96UKmcFUCl5P5JsS0HwNtXOF3n72Ob6DmHQ1cQW7e9CVluz5Mu+uKe3tzzN+f0S+AXflcqlTvQjKAAAACXBIWXMAAAsTAAALEwEAmpwYAAABDUlEQVQ4T2OgFDBCaRSQpKL9H8rECubduQrXh2EASLMlVFSVkwPCQAK3v/9gOA40HmYIE1gUDYA0YtMMAiBxkAX+sspgV6IYgGw7MgDZCgOLvv1g2PIDwUdRDjIgjgtis/3ZEDANBvd6GA6GKoANAmne+PguXB9WL/R9uwGmzWQbwRgEYGLoAMUFphIc/yV5mMHsjVuhYbASQvkvgjj7+Ze/DKdf/IDrwzAAymToFtOGsiCg9NVVKIsBuwGzVSFxDwv9yNfPwDQMLBeVAtOwAE29DYlGMAHSDIrb7V/fgbgEgSe3EDgqQYbAXQACsBQ49/YVFHEYSFbVAcvjTYm4wP//8OBhYES1d2gDBgYAxqRdwsDI+vEAAAAASUVORK5CYII=",
    "dungeons_gear:item/armor/ember_robes_chestplate": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABg2lDQ1BJQ0MgUHJvZmlsZQAAKM+VkUsoRFEcxn8ziORRzEKi7gIrU0Ky1BApSmPUDBbuvWOGmntnundkY6lslYXHxmthY83WwlYp5VGysrQiNtL1P3fUTGqUU6fz6zvn+zrnOxA8yJiWW9kDlp13omMRLZ6Y1aqfqaGdJhpo1U03Nzk9GqPs+LgloNabsMrif6M+ueiaENCEh8yckxdeEB5YzecU7wiHzCU9KXwq3O3IBYXvlW4U+EVx2uegygw5seiwcEhYS5ewUcLmkmMJ9wt3JC1b8oPxAicVrym2Mivmzz3VC+sW7ZlppctsY4xxJplCw2CFZTLkCctqi+ISlf1IGX+r758SlyGuZUxxjJDFQvf9qD/43a2b6ustJNVFoOrJ8946oXoLvjY97/PQ876OoOIRLuyiP3sAg++ibxa1jn1oXIezy6JmbMP5BrQ85HRH96UKmcFUCl5P5JsS0HwNtXOF3n72Ob6DmHQ1cQW7e9CVluz5Mu+uKe3tzzN+f0S+AXflcqlTvQjKAAAACXBIWXMAAAsTAAALEwEAmpwYAAAA/UlEQVQ4T2MYcMAIIv7//w/mIANGRrAUHOBSwwRlkw1QXJCsqgO3Zu7WFwxWxn/B7GNnmRmSvSXAbBCYe/sKWB+KC0Ca47g4GGCYQakEKgMEQDayHLJFGF64/f0HGKMDXOJwA97+hEimxL5gSNnygoHhXg+YDwZANkgMJAcCMLUgADYAOcSTFwH9upIB7n8QALOBYgGzBaAiCD1ExcKL3z+hLEwAN2DDng8M9iEPIJxwCAUCcM1QMZAakFoYgBvAqP6WkaH2DcRd0BhAsRkWK0A1YLVQQJQX8AHsBiDHAAxAxdCTOAYApcokFe3/iuycKNhfVhkohZkfKAQMDAA9K2NyyQ1J8AAAAABJRU5ErkJggg==",
    "dungeons_gear:item/battlestaff_of_terror": "data:image/png;base64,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",
    "dungeons_gear:item/anchor": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAFzSURBVFhH7ZW/SgNBEIf37EUfQNJbaBufQCFWgYitQnwCawOmNk9gQNtwB1YG9AlMq4V98AEUH+DMt+yE89i77HorguzX7J/bZGZ+M7OrIpG/JjGjN/mCbPqonmYztdduL8deZ19/TxboyQq8HUjvH3KMvb486/X6xqYe4fPjXY+n/TN1dHgQ3gGMZ2mq55PbsfW3nW4v397ZdVbDy4Hjk35eZVjgzFarZVZKXV1ehHPAFVEBUKIuHWtmDMb5YJhTA1Ij1AupA71RIqgDGCdi6mR6lyVv87l25GZ8bU78IhgnUmrAbC0hJXwzy28EUaAYua1IaVVSYaOxA2Icmes6hDM2GjlQNE7OzbaV4Ar4GOeGrFLAiXIB1RWcDYqwURsiH0aZS+RVBVcGJ7mU6m5DJ4jCN3LgbFULeiHGRQkXXIw7ySKyU3D0NI/NaDhoJqmh9k8wzHUq77xUuzjk+ub/GJHPJ+e+rOwCnCi+75FI5J+h1BdhPdjq0IkRmwAAAABJRU5ErkJggg==",
    "dungeons_gear:item/armor/shadow_walker_chestplate": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABg2lDQ1BJQ0MgUHJvZmlsZQAAKM+VkUsoRFEcxn/GW2RhlGRxF1iZEpKy0RApSmOU18K9dx7U3Gu6d2RjqWyVhcfGa2FjzdbCVinlUbKytCI2mq7/uTM1kxrl1On8+s75vs75DgSOUqblVnSDZWecyFhYm52b16pfqaWKZgbp0E03PTk9GqXk+LqnTK13IZXF/0ZDLO6aUKYJD5lpJyO8JNy/nkkr3hMOmst6TPhcuMuRCwo/Kt3I8ZvipM8BlRl0opFh4aCwlixio4jNZccS7hNuj1m25AdmcxxTvKHYSq2Z+XuqF9bH7ZlppctsY4xxJplCw2CNFVJkCMlqi+ISkf1wCX+r758SlyGuFUxxjLCKhe77UX/wu1s30duTS6oPQ+WL5310QPUOZLc97/vY87InUP4MV3bBv3oEA5+ibxe09kNo3ISL64Jm7MLlFrQ8pXVH96VymYFEAt7P5JvmoOkW6hZyveX3OX2AqHQ1cQP7B9CZlOzFEu+uKe7tzzN+f4R/ANPacs4emlR2AAAACXBIWXMAAAsTAAALEwEAmpwYAAAA70lEQVQ4T6WRQQ6CMBBFp7okIW7hBGA8hRdg4xVcmBiv48IreAYXHkI4AWxcCBdAfukvrZhA9CXNTIc/v9Mi/6JMlLZtTTaNUratN0iSxOvO83xQOKRpanV1XUtVVWph9hJFkWRZJkEQeEKCGr5BAy2xBiCOYx0hQIO72EQN0aPi/hAhxylhGCId0TSNlGWp8y52T6EGA8LTbue1qfRsDw8pikI3mpLGuwLZLJ86no53vQBrLnYCwqtggstuZao9++vLTsDfCP3IAPA98KtcOP6kwVxg9PUN5sApfjJgM7DZ3PHdZuDvOqaMPg3+ROQNRLFgQmMQV7cAAAAASUVORK5CYII=",
    "dungeons_gear:item/armor/shadow_walker_helmet": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABg2lDQ1BJQ0MgUHJvZmlsZQAAKM+VkUsoRFEcxn/GW2RhlGRxF1iZEpKy0RApSmOU18K9dx7U3Gu6d2RjqWyVhcfGa2FjzdbCVinlUbKytCI2mq7/uTM1kxrl1On8+s75vs75DgSOUqblVnSDZWecyFhYm52b16pfqaWKZgbp0E03PTk9GqXk+LqnTK13IZXF/0ZDLO6aUKYJD5lpJyO8JNy/nkkr3hMOmst6TPhcuMuRCwo/Kt3I8ZvipM8BlRl0opFh4aCwlixio4jNZccS7hNuj1m25AdmcxxTvKHYSq2Z+XuqF9bH7ZlppctsY4xxJplCw2CNFVJkCMlqi+ISkf1wCX+r758SlyGuFUxxjLCKhe77UX/wu1s30duTS6oPQ+WL5310QPUOZLc97/vY87InUP4MV3bBv3oEA5+ibxe09kNo3ISL64Jm7MLlFrQ8pXVH96VymYFEAt7P5JvmoOkW6hZyveX3OX2AqHQ1cQP7B9CZlOzFEu+uKe7tzzN+f4R/ANPacs4emlR2AAAACXBIWXMAAAsTAAALEwEAmpwYAAABDUlEQVQ4T+2Ru06GQBCFD9YSWgoTQyUkFmosKCwt4C14NEpegcQX8EZCBVZQ/FwKQkJivzLD7rr8RmNi65dM5nBmZ/YC/oolMyOEkOpnLOuzTavfNivMIRoa4vu+oJCWRvnHG+3GyEWs67rmrDD9NXTf7gpBEIg4jvm7aRrOCs/zOGdZhr7v1xtsrXoA7R6GIdI0RXB2iovbe1nZeHt5QHV4R5IkyPMcwzBw7wlXDaIowvnlHWzbxvPjEwdp8qh2zG7AOI5wXRdd12GeZ1zdXHOQLsuSa7TG5MsJFEVR7OI79ICqqqy2bWEfXjFNEz2UrEBrqtFJ6BHZWNGCUH9iWRY4jiPdDfII8w/8QwAfBE1/IelwKhsAAAAASUVORK5CYII=",
    "dungeons_gear:item/shortbow": "data:image/png;base64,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",
    "dungeons_gear:item/ghost_cloak": "data:image/png;base64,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",
    "dungeons_gear:item/hunters_promise": "data:image/png;base64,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",
    "dungeons_gear:item/armor/hunters_chestplate": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABgmlDQ1BJQ0MgUHJvZmlsZQAAKM+VkUsoRFEcxn/Gc0QWZiFZ3MWwooSw1BApSmPUDBbuvWOGmntnundkY6lslYXHxmthY83WwlYp5VGysrQiNtL1P3fUTGqUU6fz6zvn+zrnOxA4yJiWW9UNlp13omMRLZ6Y1WqfCVJDiAGCuunmJqdHY5QdH7dUqPWmS2Xxv9GYXHRNqNCEh8yckxdeEO5fzecU7wiHzCU9KXwq3OnIBYXvlW4U+EVx2ueAygw5seiwcEhYS5ewUcLmkmMJ9wmHk5Yt+YF4gZOK1xRbmRXz557qhQ2L9sy00mW2McY4k0yhYbDCMhnydMlqi+ISlf1IGX+r758SlyGuZUxxjJDFQvf9qD/43a2b6u0pJDVEoPrJ897aoXYLvjY97/PQ876OoPIRLuyiP3sAg++ibxa18D40rcPZZVEztuF8A1oecrqj+1KlzEAqBa8n8k0JaL6G+rlCbz/7HN9BTLqauILdPehIS/Z8mXfXlfb25xm/PyLfgbFyrRIjJGAAAAAJcEhZcwAACxMAAAsTAQCanBgAAAF4SURBVDhPpZE/S8NQFMVvRVBEpYEGWgiIFEQdHDqEioOLk7OLX8Ch0NlF3F1c+iEKwbXBwcXBPwTJ4FJRiggRCyk8sQ4qlWfPNbcmbZz6g9u8d/rOyc19NC6Z6MmEYahzuRx1Oh1yHId832e9VCpRpVIh13XJtm0yTXPgm8DPdtHQKM/z2IznMGLGC+Q8dA4AW0t5PiDmxvEBNU8dLqyBvABnBW4FacsFg6y5KRaD7ievz+7bvIcB2ubKArWCNq/vXhS5LZXhgFqtxu0opWj2qk5FK0/nzadEoJjf13fJMAzWq9Xqb4DW7Gc2rHm9s2ZxSByYT24DugjeBgPM9O2pAeVFM9oluX4M0wMEBCEgOz0ZKUleP3ocAKMwuIU4GFrjZu+v6iox+X9BB1kjq1Fa7eO7uLRHrLEe+1ww0sHqzDcdlgtED0fUN3IBaPhvmNQZYIhyhQKuUoaYOoN4a92vHhsErKGBuBkkd32ki2ib4PK5O3J+TIh+ALAFwu1JHFBfAAAAAElFTkSuQmCC",
    "dungeons_gear:item/totem_of_regeneration": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAwCAYAAABwrHhvAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAOuSURBVFhH7ZhLa1NREMdP7ipQH4XGB6Sm1J0itoJY695lsxOK0J0L/Qy69EO4L7hQ3GTrB6iutEXEldLago8WfEJAJeY3uf/L5PQ+slCyyR9OZs6cMzP/e94k9Hq98Oj2cl/0TPdFdslWY8qkivfL63N35VymF5Vk7sSRXkjx+M61HnVkajoEtclPcnPvi+lry63QvjRrcbBXIUlluNc+bw4Ls9MWjCAKih2ptqWzjUxHxsk2dwf2UZDAmEBb77+Z/Pi1a/rFM8fCQnM6C4Rcu9oyHUi3fv02fITTR+smva0IiTop8fULJ7PgEMqT9BFpAAnAxwDaZatCosSnjteNBCD4+saOlYxMf1ipC/jI1+uC18tQW1ls2vwpOUTEniBFuu/vdQ/sz9/u19JqLmpX5meyBfTh+yAQ0NzHwRkJQXNdhkoC8QgInoxHnNSPAIhHofNidzQCfniBDd+7A9OX5mdM+roSxX7UvQ5UBzGhGqdVqmdg+60/2wmdl3uhf1z1ew18Htbr4Wa3G9qLTVuc2hV58EmByNzvvB4mEI+AAAlw48GGSZI/+f0nrN66bPU4uRKyRorWBtO6/fnHMAHObhQ5MbSeDIFX3xxY8l/R/qZN8681U7Uw40VpBFjxfnXH2N7/aXKuMWWyCNo5MXzseATsKOYrkATwQaSTmHkH2PSVapdUIiQjhWTRkVTFOjhkR7HmHEclkK4jFmgKvE2QTf5V0wHsKGZeWFToENJikS5y2J6++mQ22vR1WgcC8WivOoRAok5y8MGk+xVPH5L6/SybSKXm0ZD3SokLWzW2/atyyBA/reJnmUpc98+v2LesJHnPsKrnlH8lIf0zjZcUixG97KQUEjppG+lZBrD5RPTTW482+fE8UyKzl5wnebBtyGIjCDqSL+CsFzEkO4EtiJ5txfSxAvAFfuvJVoaEIDyhRASICIilkqsPvgJtquedE3mwKQAk5x4QEZ5fGk5I6olGu/ogPXxdfapgz3I5ygEifIGmAJLo2HxQT0J26p5IFbLbEPj504PDkwKegG5AUHTsVp2GQ29CoERFq5lE9PFEgPwEtVcRSPgKnCksIBy10DQFQDr9IIfUCMiGn4jT5keoCAlflCVMLx0/h8y77+OhlU6bpkBy5F0ASxLy5Sw2XUhcLnSAlPro5tNlhI02bkj8qFcNeQzbBQRVAOCD+G0KfJuu4zipyOkjSpF3QfjyP29CSo2fcSL7f2BcmBCYEJgQmBCYEJgQGDOBEP4CC+4w+LA6AWYAAAAASUVORK5CYII=",
    "dungeons_gear:item/armor/fox_chestplate": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABgmlDQ1BJQ0MgUHJvZmlsZQAAKM+VkUsoRFEcxn/Gc0QWZiFZ3MWwooSw1BApSmPUDBbuvWOGmntnundkY6lslYXHxmthY83WwlYp5VGysrQiNtL1P3fUTGqUU6fz6zvn+zrnOxA4yJiWW9UNlp13omMRLZ6Y1WqfCVJDiAGCuunmJqdHY5QdH7dUqPWmS2Xxv9GYXHRNqNCEh8yckxdeEO5fzecU7wiHzCU9KXwq3OnIBYXvlW4U+EVx2ueAygw5seiwcEhYS5ewUcLmkmMJ9wmHk5Yt+YF4gZOK1xRbmRXz557qhQ2L9sy00mW2McY4k0yhYbDCMhnydMlqi+ISlf1IGX+r758SlyGuZUxxjJDFQvf9qD/43a2b6u0pJDVEoPrJ897aoXYLvjY97/PQ876OoPIRLuyiP3sAg++ibxa18D40rcPZZVEztuF8A1oecrqj+1KlzEAqBa8n8k0JaL6G+rlCbz/7HN9BTLqauILdPehIS/Z8mXfXlfb25xm/PyLfgbFyrRIjJGAAAAAJcEhZcwAACxMAAAsTAQCanBgAAAEbSURBVDhPY6AUMEJphv///0NZhAEjI1wbxIB6LQYU3Q1X/yNUIIEGbUYUdY3XGBiZoGyGGH0GhiQnATCNrhAEQGIwNSD87hdEnAVCMTC8/szAIC0MYYMUoBsCEvv19gMYg9TCANgFjgUZDDvvMTDc14sAS4IUIdsG0wySe+qYwbD8BgNDcFkGwoBXz5+C/W2fOp0RZBAMgDQhA5BGkJpJt/8zgvSAADiwkGMA5leYM0V5ITQITDoNxEDNUC44NsAuADGQowakGaQRpplNWADF38jq4bGADEDeAPkVbCMQg8IG5HyCAOSVA7MygNR/hlWNvmAamQ2TwwmQFWPDMDlkgJLi0CVxAeTwgrPI0QwCqDwgIGQQugEUAgYGAGFgoN6JT9KAAAAAAElFTkSuQmCC",
    "dungeons_gear:item/armor/fox_helmet": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABgmlDQ1BJQ0MgUHJvZmlsZQAAKM+VkUsoRFEcxn/Gc0QWZiFZ3MWwooSw1BApSmPUDBbuvWOGmntnundkY6lslYXHxmthY83WwlYp5VGysrQiNtL1P3fUTGqUU6fz6zvn+zrnOxA4yJiWW9UNlp13omMRLZ6Y1WqfCVJDiAGCuunmJqdHY5QdH7dUqPWmS2Xxv9GYXHRNqNCEh8yckxdeEO5fzecU7wiHzCU9KXwq3OnIBYXvlW4U+EVx2ueAygw5seiwcEhYS5ewUcLmkmMJ9wmHk5Yt+YF4gZOK1xRbmRXz557qhQ2L9sy00mW2McY4k0yhYbDCMhnydMlqi+ISlf1IGX+r758SlyGuZUxxjJDFQvf9qD/43a2b6u0pJDVEoPrJ897aoXYLvjY97/PQ876OoPIRLuyiP3sAg++ibxa18D40rcPZZVEztuF8A1oecrqj+1KlzEAqBa8n8k0JaL6G+rlCbz/7HN9BTLqauILdPehIS/Z8mXfXlfb25xm/PyLfgbFyrRIjJGAAAAAJcEhZcwAACxMAAAsTAQCanBgAAAENSURBVDhPY6AUMEJpMPj//z+UhR8wMiK0oRhQr8UAN6HxGna5d78YGCbfQchhKJr+RowhnO8VVAQVrPwEkcNqAMj5DdqM/2P0GRjYhAUYfr39AJWB8EHg6YMPDMtvMDBMuv0f6AuIViYwCQTImkFA0jkCzgYZBsLSCgIMkRoMDHmqjHCvwg0AAdXlDAzyUyA2v72wA8UVIACSs9oC5UABigG3IyEYpPG+diHYQBB+atfI8PozRO6YD1QxFKAYAHNy0BVdMH1geiMYg0DwWUkwLcoLpuAAxQBQIMHA19ePUDAIgFyBDjBiwV0JYRs6WGv8HCMWUADIEFBakJSUxEiSILFcFZAS4lLryAEMDAAWuHSnaKdIewAAAABJRU5ErkJggg==",
    "dungeons_gear:item/armor/grim_chestplate": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABgmlDQ1BJQ0MgUHJvZmlsZQAAKM+VkUsoRFEcxn/Gc0QWZiFZ3MWwooSw1BApSmPUDBbuvWOGmntnundkY6lslYXHxmthY83WwlYp5VGysrQiNtL1P3fUTGqUU6fz6zvn+zrnOxA4yJiWW9UNlp13omMRLZ6Y1WqfCVJDiAGCuunmJqdHY5QdH7dUqPWmS2Xxv9GYXHRNqNCEh8yckxdeEO5fzecU7wiHzCU9KXwq3OnIBYXvlW4U+EVx2ueAygw5seiwcEhYS5ewUcLmkmMJ9wmHk5Yt+YF4gZOK1xRbmRXz557qhQ2L9sy00mW2McY4k0yhYbDCMhnydMlqi+ISlf1IGX+r758SlyGuZUxxjJDFQvf9qD/43a2b6u0pJDVEoPrJ897aoXYLvjY97/PQ876OoPIRLuyiP3sAg++ibxa18D40rcPZZVEztuF8A1oecrqj+1KlzEAqBa8n8k0JaL6G+rlCbz/7HN9BTLqauILdPehIS/Z8mXfXlfb25xm/PyLfgbFyrRIjJGAAAAAJcEhZcwAACxMAAAsTAQCanBgAAAFrSURBVDhPY6AJ+P//P5RFGDDiUszIyAhlQQBOdaTYhg2ADfD1tsMw5fOXbwwHDp4BO8PB3uQ/Lw8XWBwZbNl2GOJOHy/b/wH+3gxvXr9iEBEVYzh0+BhYwcNHT8G0vJw0mLaztYKrWbx0NcPBQ2cZmcAyQACSgNFaGipgdmx0KBiDgNz9ZyhqYADuAjAPCEBO//btO5gdHOABptdu2AGmubg4wTQMgFwAD2oFeYn/HOxsDOISogyebvYM127cYbgOxCCgCXQRyAWHmf8zvHzxmuHHz18MDx6+AOuFewEZgPwI8u+9+y/BGMTmFuSHyqICuAtg0QkKcZALuvsXgvkwkKmhCHYBLGZg6QTDABEREbwJw9JcC0yDohBEY3hBR1uBobQwnqGzrRQqwgBmg8RAcjZWplBRCMBwAQiAvAGir1x9AOaDNIIAyPmwRAdzAdwAEAAZAvIbsmHIAD1/gACmCBSgG4JNMwMDAwMAjtKVy5qgUjMAAAAASUVORK5CYII=",
    "dungeons_gear:item/armor/grim_helmet": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABgmlDQ1BJQ0MgUHJvZmlsZQAAKM+VkUsoRFEcxn/Gc0QWZiFZ3MWwooSw1BApSmPUDBbuvWOGmntnundkY6lslYXHxmthY83WwlYp5VGysrQiNtL1P3fUTGqUU6fz6zvn+zrnOxA4yJiWW9UNlp13omMRLZ6Y1WqfCVJDiAGCuunmJqdHY5QdH7dUqPWmS2Xxv9GYXHRNqNCEh8yckxdeEO5fzecU7wiHzCU9KXwq3OnIBYXvlW4U+EVx2ueAygw5seiwcEhYS5ewUcLmkmMJ9wmHk5Yt+YF4gZOK1xRbmRXz557qhQ2L9sy00mW2McY4k0yhYbDCMhnydMlqi+ISlf1IGX+r758SlyGuZUxxjJDFQvf9qD/43a2b6u0pJDVEoPrJ897aoXYLvjY97/PQ876OoPIRLuyiP3sAg++ibxa18D40rcPZZVEztuF8A1oecrqj+1KlzEAqBa8n8k0JaL6G+rlCbz/7HN9BTLqauILdPehIS/Z8mXfXlfb25xm/PyLfgbFyrRIjJGAAAAAJcEhZcwAACxMAAAsTAQCanBgAAADqSURBVDhPYxhc4P///2AMA4T4IMAIpcEAJOnrbYeqAg1s3nqIEQigPDQDfLxs/9tYmYLZIqJiDG9evwKzkcH2XQcZDh46C9fHBKUxAEjzt+8/oDzcAKcBIMDFyQFlMTC8rumDslABhgEwW0FeQMa4AIYBIFvXbtjBMHP2IqgIA5h9yEQLykMFWL2QnhoHxleuXAFjENvuzDWsYcICpcHg85dvYBrZdhA4evwcAwPQBZ5QPjJAiUZ7O+P/9rbmKIEHA1+2H2JgcjBjOHj4JEo0ohgAAqC0AKKPn7wG5sOAjrYCmEbWPCwAAwMACrBbg4+DujEAAAAASUVORK5CYII=",
    "dungeons_gear:item/tasty_bone": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAQCAYAAAB3AH1ZAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsIAAA7CARUoSoAAAAFUSURBVEhL7ZO/SsNQFMZPAimiUGzRTp1EEaG7e4caBJ2FPoAv4wv4AL5AB8nk4uTiFHCwOHWK0kjwH80Q73dyz+ESkMZ2zQ9uvnvuhXznnJx4V6NhQTU4G50Q9ftEs1mphsOLsccbQ2HI36fU6hzoWR385OObN9BpmrG6S+7YNIqI4rjUCjCP4ycb1cfHQ4zaQcDqIndcuUsljm7vaDA4osf7SbFIn2t1FXACf5HlOWvy9altV5x4cnNdhKdDTSLY3rc3y/HFpArOf/IF73ubW6zm7URhWC6LmGfpnM7Hlx5mANjrpfhu292Kca7GggwhMPr28qDmO3vH/xo+oZwBY+h2YiNosXLrDXrnDqFJpt3prmUO+BOgUmk3YlQPc5yrua18nryyArR7HXOgQyhVA5giFnNJDnR7u+Wm+lesCCegVVpgKAtocu4QVv+KhoaGlSD6BV/RsX6pKqIQAAAAAElFTkSuQmCC",
    "dungeons_gear:item/armor/cave_crawler_helmet": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABgmlDQ1BJQ0MgUHJvZmlsZQAAKM+VkTlIA0EYhT/jLYqFW4hYbKFWKqIilhLFIChIjOBVuLsxUchuwm7ExlKwDVh4NF6FjbW2FraCIHiAWFlaKdqIrP9shAQhggPDfLyZ95h5A6GDlGV7FT1gO1k3GgnrM7NzevUztVSh0Y1mWF5mYmo0RsnxcUuZWm+6VBb/Gw3xJc+CMl14yMq4WeFF4YG1bEbxjrBmLRtx4VPhTlcuKHyvdDPPL4qTAYdUpubGosPCmrCeLGKziK1l1xbuF26L247kh2byHFe8rthOrVo/91QvrF9ypqeULrOVCGNMMImOySorpMjSJasjikdU9sMl/C2Bf1JcprhWsMQxQhobI/Cj/uB3t16irzefVB+Gyifff2uH6i34yvn+56Hvfx1B+SNcOAV/+gAG30XPFbS2fWjcgLPLgmZuw/kmND9kDNcIpHKZoUQCXk/km2ah6Rrq5vO9/exzfAcx6Wr8Cnb3oCMp2Qsl3l1T3NufZ4L+CH8Dhplyr7QPiRsAAAAJcEhZcwAACxMAAAsTAQCanBgAAAEISURBVDhPYxjc4PHjx/97enr+Q7lYAROUhgNVQ9v/MPzy5UsMMbAAEkAxAKaAi0+QQURaESwGAiA2SOzrp3dwNTCA4QKQQiklTQY5dQOGYw/fMdz/BlECEhOVUQYbggwwDeAVANNSx+oYbl69wnDn2iUGi7frwGIwOWTACKXBIN6Q578QB4R9QjiIwcjMAGzApy//4Ia8+8HAsPD8F7g+FAOklLX/y2sag9lvnt4H0zAAC5OH188yPLt7FdMAkGZuPiEoj4Hhy4s7UBYE8EioQFkM4HCAGYJiwP9vqAGECzByCWEaAAIgQ0D00ztXUMRhQFpFByyP1QuEwP//iOhnZCRa2+AHDAwAOE1f7otWGs0AAAAASUVORK5CYII=",
    "dungeons_gear:item/armor/cave_crawler_chestplate": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABgmlDQ1BJQ0MgUHJvZmlsZQAAKM+VkTlIA0EYhT/jLYqFW4hYbKFWKqIilhLFIChIjOBVuLsxUchuwm7ExlKwDVh4NF6FjbW2FraCIHiAWFlaKdqIrP9shAQhggPDfLyZ95h5A6GDlGV7FT1gO1k3GgnrM7NzevUztVSh0Y1mWF5mYmo0RsnxcUuZWm+6VBb/Gw3xJc+CMl14yMq4WeFF4YG1bEbxjrBmLRtx4VPhTlcuKHyvdDPPL4qTAYdUpubGosPCmrCeLGKziK1l1xbuF26L247kh2byHFe8rthOrVo/91QvrF9ypqeULrOVCGNMMImOySorpMjSJasjikdU9sMl/C2Bf1JcprhWsMQxQhobI/Cj/uB3t16irzefVB+Gyifff2uH6i34yvn+56Hvfx1B+SNcOAV/+gAG30XPFbS2fWjcgLPLgmZuw/kmND9kDNcIpHKZoUQCXk/km2ah6Rrq5vO9/exzfAcx6Wr8Cnb3oCMp2Qsl3l1T3NufZ4L+CH8Dhplyr7QPiRsAAAAJcEhZcwAACxMAAAsTAQCanBgAAAFASURBVDhPYxhwwAgi/v//D+YgA0ZGsBQc4FIDVqVqaIshe/v8YRQTcKlhgrIZRKQVwZiLTxDMnxfG+5+TkxOMQWyQGEgOpg4GWKA0w7fPH8C0wad9YBrku4CUPAjz5TQGK4bzDAyfGBguMDhBxKAA7IKvn94xvH5yFywgxAHBIHDt0nUwBgFkcZBakB4QwAhEcXFxMCda+RvDPjaIbU6/9jEsvcsFZr98+RIeNqBABLsAOcQ/f/4MZTEwPL9+AoxhAFkOpgceiOjAxfoHlIXKRgfwQIQBA+dQBgVFSYbERfMZnMMTwWKBk/oZgtMTGR7cfw7mIwO4C2BOevP0PjzgkAMRRIPk0AFOL+ADyGGGYQAokWjpaYLZ14/vAGMQAImB5JA1YwWgKLX0ifsvJiYGToEgzMbG9h8khi0/UAgYGAAq13oX47mgQwAAAABJRU5ErkJggg==",
    "dungeons_gear:item/vine_whip": "data:image/png;base64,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",
    "dungeons_gear:item/enchanted_grass": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAQCAYAAAB3AH1ZAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsIAAA7CARUoSoAAAAIjSURBVEhLvZSxbhQxEIbtiyIKpChkE7pUIEXwDuQZkhqJBp4AEYUuoouESEMJFBSpkzzDvQOIghoJ7gRcBBFFMPPNzni9WS9lPsm3Hs/Mv+Oxb0NKKY+1Nzzaedif5Xlz2q3PQn1expS5pWZtTELB/EmKzdsoCsJqo4+SeYypSSmaGZizZmaH5aKFphoj5AJcKG6omVk5iCl9a+fDkro1Yog1U3GtapHGxJ2D3fyY62N5s+1MwGe7j4chMTSANfERQ6xiuYCmd61WyESd5pjK8N1CfDxNeRftQ1+enofI8CKyT2LJMVO10FSKQkp6d2DHAm4dSdsPmxhurus6fLBnjZ5PcshFA9M1x8gFnFoX/i5kcUXOc0/sX7Nw+TmE9TNpsUYJRXt9zi8xxJJDLhpogWvX0AIQ2GIiLN0R22/uxv3w/WmKfizafjpjMPdjIIZYcgANtADtouweWsBXGbeZCHqbZQeLl20RU6menWgry907soaPGGJZIhcNLxxt3lFDC7hn58Qt9bYpv9s02qmY3eM/MWj5zfd3XCXfgbuvuht7/uVEL+LJ67ad8BEhOd8BsqY+gxxy0QA00R4jF3D5M4RHz8y4YV8yGdsPW6FP+lvHfcTmj5VpoIn2GLmAxQu5bBcW/GfetfRioa3cFfH07sGgjazh06OTWNBc0UALTbTVUSEX0MOEHITeH++aNQTfYJdXNMaQqzr6F70W6h24NkL4B3xCY/BO+g4LAAAAAElFTkSuQmCC",
    "dungeons_gear:item/satchel_of_snacks": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAEhSURBVFhHY1zen/z/7av3DPiAsJggw7lD+6A8/KBr3T1GKJMowDilMug/PguM7JwYQA58eOM8g6IoB1QUO7j/+gd5DgAZvvXkY6gQKvA2l2WQ1zCEOwBkCTYAkyPVAUxQesDAqANGHTDw2XDAC6I52Xr/oWy8gFvFFMrCDyIK5pDmgGMLCohywLmbjxiy29biNXxqVfB/QmrQAdPzV68YiMG0AuBcoOlZA+aAgOALRgYrLScwDcIXtx+HytAGgB1wfXsL2BEwh1zftx9M0wMwru2K+g+yGOQIEMDmY31PS4ag0qUkxS2xAOwAKBsvoJkDDs/JJsoBNslTaOOAaWmaRDkgc+Y12jjg/3+i7KcZGK0NRx0w6oBRB4w6YKQ7gIEBALbLl3JgtICYAAAAAElFTkSuQmCC",
    "dungeons_gear:item/powershaker": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAADkSURBVDhPY/z//z8DDGyelPhfTFyC4dXLFwzINDowD29nhDIZmKA0GMAUo9Mgg2AYHaAYgK4AmwZ0gNUFMIDN+egAbkCVB+N/mI3oNMggGEYHjCdWVIA1giTx0b558+EBhwI+fvz4H4RBBsHY2MRAsYUNM26amIA16tBp5KhDBow3eHn/7/z9m8GdlZUBH533/TtWA1g+zM5mUATa8gFoCz4aJ/BV4wR65T9DpTvIS9j9iQ8zOel+Bxt07wkHmCYZwExylGcFUpg2EMIoKZEcADdAjIcZyiINwA1QkvkBZZECGBgA/hMDKEFoF7EAAAAASUVORK5CYII=",
    "dungeons_gear:item/armor/full_metal_helmet": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABgmlDQ1BJQ0MgUHJvZmlsZQAAKM+VkUsoRFEcxn/Gc0QWZiFZ3MWwooSw1BApSmPUDBbuvWOGmntnundkY6lslYXHxmthY83WwlYp5VGysrQiNtL1P3fUTGqUU6fz6zvn+zrnOxA4yJiWW9UNlp13omMRLZ6Y1WqfCVJDiAGCuunmJqdHY5QdH7dUqPWmS2Xxv9GYXHRNqNCEh8yckxdeEO5fzecU7wiHzCU9KXwq3OnIBYXvlW4U+EVx2ueAygw5seiwcEhYS5ewUcLmkmMJ9wmHk5Yt+YF4gZOK1xRbmRXz557qhQ2L9sy00mW2McY4k0yhYbDCMhnydMlqi+ISlf1IGX+r758SlyGuZUxxjJDFQvf9qD/43a2b6u0pJDVEoPrJ897aoXYLvjY97/PQ876OoPIRLuyiP3sAg++ibxa18D40rcPZZVEztuF8A1oecrqj+1KlzEAqBa8n8k0JaL6G+rlCbz/7HN9BTLqauILdPehIS/Z8mXfXlfb25xm/PyLfgbFyrRIjJGAAAAAJcEhZcwAACxMAAAsTAQCanBgAAADcSURBVDhP1ZIxCoNAEEW/ISewE9LZW5gmB7HOFWwSMFeQFLmAXiA3CaSxlzQpZcETbNxxZ9hVEVKFPBj/zO7MZ8HBzwmsQmtts5EgkCuBe9w7r2tqsgabeAZpmnoOz9ObdH/dkfZ9T9q2rcxtrQpVVaFpmrE43IHXA3meU5kkCbIso5zZWBV4+Lg707DkA2LsMHuBQSmFm7ogDEOph6/ULrMXmOa6rlGWpT0B5SZGI5+ZgUtRFBRrLBp0XWezLzF7YH5lFEVDqqnmMGdxHNO5i7cHzLSJWdrOvwf4AM/fWnREdrY/AAAAAElFTkSuQmCC",
    "dungeons_gear:item/armor/full_metal_chestplate": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABgmlDQ1BJQ0MgUHJvZmlsZQAAKM+VkUsoRFEcxn/Gc0QWZiFZ3MWwooSw1BApSmPUDBbuvWOGmntnundkY6lslYXHxmthY83WwlYp5VGysrQiNtL1P3fUTGqUU6fz6zvn+zrnOxA4yJiWW9UNlp13omMRLZ6Y1WqfCVJDiAGCuunmJqdHY5QdH7dUqPWmS2Xxv9GYXHRNqNCEh8yckxdeEO5fzecU7wiHzCU9KXwq3OnIBYXvlW4U+EVx2ueAygw5seiwcEhYS5ewUcLmkmMJ9wmHk5Yt+YF4gZOK1xRbmRXz557qhQ2L9sy00mW2McY4k0yhYbDCMhnydMlqi+ISlf1IGX+r758SlyGuZUxxjJDFQvf9qD/43a2b6u0pJDVEoPrJ897aoXYLvjY97/PQ876OoPIRLuyiP3sAg++ibxa18D40rcPZZVEztuF8A1oecrqj+1KlzEAqBa8n8k0JaL6G+rlCbz/7HN9BTLqauILdPehIS/Z8mXfXlfb25xm/PyLfgbFyrRIjJGAAAAAJcEhZcwAACxMAAAsTAQCanBgAAAFfSURBVDhPtZIxa4NQEMfP4loC4tStRHCTEkFwy9Yhq2s+Q8AP4OAHEDJmdnXN0C2bRTAUNyHapRQKIvgJbO+vT4xJ6FD6A7n/u3d375736F9o27ZXvyOJYNM0h6zj8SixFXuShCUtFoshJk1TOO+w6tlsNr26zTRGFifzRl3X1DQNzedzcRJOEWve4xiOFXkStyWSmeVyCZtlGfm+D+15HhmGAX04HGAVRaHtdtsVSKMHOOk9oTflBZILiKSxfqqfiR4taNP5JJnbotcPOIDSGe5InHbGF38JZNPcd3cUf1vTtDaKIuhbOI5Dp9MJeTwdGd4Ru90O1rZtiuP4Qk85GyNTliU+vsI1PQWtiAfSj5AlqKoKVlVVWKYoCprNZtD84IYrrNdryvOc9vt97yFyXRc2CAJYZrVaka7rFIYh1mcdMJbVjYgLcfBUJ0k3AYY7QIExo1d4lZ8rXOT8AaJvqium0ICqq64AAAAASUVORK5CYII=",
    "dungeons_gear:item/masters_bow": "data:image/png;base64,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",
    "dungeons_gear:item/flaming_quiver": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAQCAYAAAB3AH1ZAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsEAAA7BAbiRa+0AAAFgSURBVEhLY9wlJ/efAQ+Y/O4NlIUAuUIiUBaq/KbPXxlBdI6X/n8XSxWw2J7jdximbLsIFgeBH/5K/zk23oPzwQ44+O0Lgz0XD1gAxIYBkBjIgle//0BFGBjEWFnADoDpgcmDxGEOIAUw+vJw/b/y4weUiwm+/8cMIE5GRgYdDg4GkD5keVNOTgY9oHjL67coDqkRFf5/CagW7MAKwf8MHS0MDBU1DAwd7xlpEgK75eX/uz58iMFGBrCoYILyqQpAFoIsxmU5CMDSAU0cgBeAooBh6n8IPQAO+HFdEEhmM4LiH8SnuwOQsyAI0MwBoESKnKBhAJT4wFEw1Yp2UQDKdqCsCMIgNlQYDLYJA62cupThx64XYD7doyBo3h1GhuxjjDTLBTDfQ7ngQgklFMBBP/U/JCqo7AA/Xm4Uy2EAJAaSA7HBQQ+MAnBUAAFNKiNSAON/LGU9PQHdEyEqYGAAAPd1xeSPRkVsAAAAAElFTkSuQmCC",
    "dungeons_gear:item/satchel_of_elixirs": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAR0SURBVHhe7ZhZaBRJGMdrEjMmxuiMbgaJrsb1AB/MugHFFxW8HpSAJ4KLgiiIJ7IKi+iDD4qoIOKBCIogKHjtLmTXB8EHdx+WRbwiy4LxRqPGa3Q2iTiacf5f6hurK304M+0cdv+g8n3dNf/6uv7TXV2TQCKRENkwZUSF6QA1vT6IA9uWUr5q0xHR0l5Kuc7z9rcyy4zrjxIBmRIH1zUYrmfFnkZDv44rBtx+ltkkhlWXkwGv2+SJNOlbWUAGYDI6bIxVn2oAJpMOrNEN0O/IC80dtgaUyOgKCyctFw31P1LU+XnWRLF22niKhYSrBsRi/4uqqt4UdTra3omKyiDFL8m8mVMNzQlXDeDJI+rw5BELiazXgEXfBxN/3Y9ntAZMGFImmp7Hi3sN4FcdJqQ3xqqPtfnE1UegEEh3DSj6R+CbXsax9UnndB+AVxwvdDt++9NgAF6NvECeuHiI+nA+232AboBOTvcBdq86u1dkPnHVALtXnd0r0k1yvgbkeytcMGtAJqgGZIIba4ArBsjUQK5+DmdtwOTh5ZYT2PfTfMrX7D5tOQErikVvuwiW9O8js/yQi/o98Ofs5jl00BZ9QXHx/osUdY6tnkSxMtSf4tytv1BkPcAYql6dhJM+H/VTd0DTtUvi9r071JjOF28MA6Cv9dkD+qwKiuIcGvqtUPU8WeZz66NlU5/1XD9wZe/SRKTzIXVUVdINIWJt7ykfOuIHOr7bfDV1DiCvGzNW3H1TQcdD+3TQoHZ6FfQPq/1OtJYMouN81i9tbv5vy+xxteJ9PCa7hegZ7LoxorcqxNV/H4tw+G3qHHgX7xS9y8vFin2N4vw/N8SCiaNEe6xV9prrVaD/tna4WLbrFOnTrY88WBo01H/6pCX1mXTqd1mmEVr2R/IWeZ28nV6KUPK4rLpf8rnpK6KHZ1I/O83gdlK/obJ5J0gbSepGJo85j59ZSP26XsepPmpFqiklUF8dM536n2xVQCGIokc3U6NcFge4AB11UC50c+dKaoDPAej1NUDFqb4TTvVBtzVAXzyu1W0Us6c3UP7r+UYxpmk75UB9hoCqh25IeKC4/+qRQc/nMI6dnrGrDyLVgy310AJVD9QxWF+yYe9xeao7c38PU9PhbxtaM3392PpUcYAc5xgnPSYwZ/1iERgdpoacJ6VipQd6fTOgNX0EsgHf9I3wSdOGvlyAOpFVIUNTa6uPcMoA/bluefBEZsbcCdzmVvx9/bLMuqPWN6vndA2q3uwa1NrqemW6DwDnQktk1sWM6FGZma8BrIeuZvAAOs+u44J4AhjHTg+4No+jasHn6KHV65vp6ccQtpLYSADVBDPYaWxE1K1osepTBgC7VxPgPTSjXgDjNAZw+i1gxRepDwPQ8CiY5Wbnvqb+QF2NyO4/IkVO1v8RKnZc3wcUG74BMnoW3wAZPYtvgIyexTdARs/iGyCjZ/ENkNGz+AbI6Fl8A2T0LL4BMnoW3wAZPYtvgIyexTdARs/iGyCjZ/ENkNGzeNwAIT4CIOUSJt5w6jgAAAAASUVORK5CYII=",
    "dungeons_gear:item/armor/highland_chestplate": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABgmlDQ1BJQ0MgUHJvZmlsZQAAKM+VkUsoRFEcxn/Gc0QWZiFZ3MWwooSw1BApSmPUDBbuvWOGmntnundkY6lslYXHxmthY83WwlYp5VGysrQiNtL1P3fUTGqUU6fz6zvn+zrnOxA4yJiWW9UNlp13omMRLZ6Y1WqfCVJDiAGCuunmJqdHY5QdH7dUqPWmS2Xxv9GYXHRNqNCEh8yckxdeEO5fzecU7wiHzCU9KXwq3OnIBYXvlW4U+EVx2ueAygw5seiwcEhYS5ewUcLmkmMJ9wmHk5Yt+YF4gZOK1xRbmRXz557qhQ2L9sy00mW2McY4k0yhYbDCMhnydMlqi+ISlf1IGX+r758SlyGuZUxxjJDFQvf9qD/43a2b6u0pJDVEoPrJ897aoXYLvjY97/PQ876OoPIRLuyiP3sAg++ibxa18D40rcPZZVEztuF8A1oecrqj+1KlzEAqBa8n8k0JaL6G+rlCbz/7HN9BTLqauILdPehIS/Z8mXfXlfb25xm/PyLfgbFyrRIjJGAAAAAJcEhZcwAACxMAAAsTAQCanBgAAAF6SURBVDhPpZPNSgJhFIbfsTSLFBoDg8gsV5JOgotWrdpEu6AriO4guoroFkLaBe0EadOqpUKlSYtI0TYKjcIMOanp5Dnz4xgDBT5w5pz35fvO9zMzmBbBzIyu62b1N4JgTOXnVsg3MTO84MHT0YypDLZvBlDCCVMZFAoFow01kEJeNonXYBxSr2Iqg6JvEytyGfun56wzmQw38JCgFQm1P+So7r6g/dmdCPIIWZZxe3EGrVpkPcvPEU1tYFaAP+JF7PAEqqoiEAhw9keuUVU6aGSz0JTxWF76rq4JVpD+qvcRjUaptDN5RD6fF54/uhykjb3/YuM+DlEUkUwm7UyeG9zAeiUW6XQarVYLpVLJzuRZ0Hhrjr0DZxNaMVe7wnvwwc7kucGznB/QXmReb3aGWD9OoXb5yJ6zprM7F3O9g53VRSgNFUsHMQ6qyXPDtUFFlLD2nUI798ZBNXluuB6BMh3DelWJ5Tl7QFnujfc/YkIQ//mhnHcwJcAP9FKnm3hsJjYAAAAASUVORK5CYII=",
    "dungeons_gear:item/armor/highland_helmet": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABgmlDQ1BJQ0MgUHJvZmlsZQAAKM+VkUsoRFEcxn/Gc0QWZiFZ3MWwooSw1BApSmPUDBbuvWOGmntnundkY6lslYXHxmthY83WwlYp5VGysrQiNtL1P3fUTGqUU6fz6zvn+zrnOxA4yJiWW9UNlp13omMRLZ6Y1WqfCVJDiAGCuunmJqdHY5QdH7dUqPWmS2Xxv9GYXHRNqNCEh8yckxdeEO5fzecU7wiHzCU9KXwq3OnIBYXvlW4U+EVx2ueAygw5seiwcEhYS5ewUcLmkmMJ9wmHk5Yt+YF4gZOK1xRbmRXz557qhQ2L9sy00mW2McY4k0yhYbDCMhnydMlqi+ISlf1IGX+r758SlyGuZUxxjJDFQvf9qD/43a2b6u0pJDVEoPrJ897aoXYLvjY97/PQ876OoPIRLuyiP3sAg++ibxa18D40rcPZZVEztuF8A1oecrqj+1KlzEAqBa8n8k0JaL6G+rlCbz/7HN9BTLqauILdPehIS/Z8mXfXlfb25xm/PyLfgbFyrRIjJGAAAAAJcEhZcwAACxMAAAsTAQCanBgAAADaSURBVDhPYxhwwAilsYL///9DWQjAyIiqBcMAY2NjTF1I4OzZsyh6UDggzbY2tgzvP7wH8/38/MD0pk2bwLSggCDDjp07GG7cuAHXxwSlyQYoLtAQZP2vIsAK5TEwJPYsBtPzS2LBNAjcYZdDcQELlAYDbiU9BhUkL8CAsF0omAZ54Q7QC8gAwwsgzefOnWPYtWsXmA3CIDaMjw4wAtHb2xvKY2CQk5cD048ePgLTILBq1SoUL2AYoKOjA7YNG3Bzc2M4efIkigEYAGSIhoYGRloAiWETHwUMDABGJFEjsZ3E7QAAAABJRU5ErkJggg==",
    "dungeons_gear:item/shock_powder": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADgAAAAkCAYAAADckvn+AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAOGSURBVGhD3Zg/aBRREMbfnYhKzj8xGHMEFUERRYVUaYzYpYmVSCwELW1ipSksFJsU0Ub7oJVEMKDEwlZJY2OhoIidEhIVjZqTRIKc+Sb7nZN3u7f3Zi+X6A9e5v29fd/OvNnN5gZ6+stukdatG92Owmb3uTSLptQJ+zQz3+fFfip9EwsK61tcaeFnpU7YF8foiyc52Gsnz5evj9+tqmdFBELckV1FNz1TirqXRKEP6P6O1oLYVx+mRCQFpgnS44Bz2gvbxALsA8IuHj9TueloQzCudfvZaLDo3NW+c2UIwYbrgZ6FUKx5Ozm9zHNp+DcCAnGTYCGIkUHYxzmhIvP4EycOP6oLYbhqr9YrDtSay+tADCMDfRRnQQTq8+YLIrrfP5N++KWhRdIjFIWCc4nCNsfNIaqTS5w4DUJGExqiPgc6O+Scod7I5ELEg/WKA5yjvW4RR6/z95hIkGCYZGDRz3H2h1AVohZCQ9RHb5whiT7UIZriLYhAC/ocWjzINRQUJ4AZlmOcG4JZoPa6xYNco5MJBSCZoLDNMb4UhLDqSeZE10RUS+bCSMmceBriQQva66/f9SWWrOT9jcJDvpdAUn/WBLPS5BGaeO1KEhonDHP5TsrQDBHazJtSCVEtEtavo+CdFYXiiC8SVotgW/dbz2wolf8mrCDJZAFJptZZO7T/caYkI1kUFWRPpGK8OrGdhJ5nATeF64vtD1ZUoIQoxeHBinraowLzsEntPa5LK1jD6zQD8WDaxQYvT4odvtEpliC0sZbWAjyURuYQrbU5Efd1wg2P9Ec9y8kiDmtP94xHrdocHvxiEln5JqN5/vGN2LGbW0QcODV01HXvPCh1TVaB73/cd8XWqMNjambxjEZjQw/nTALzuIgmSRzgmGZ+fiGqhYMb071vndvdFl/0mJUqD0KEFhdHUriCTRtqb2bu1++otsRs7pFYeEp7DLANe+epzYMVgdzYwNl7YpO4dKvX7Wlrkzo3myYqDq61fIYIQR4TeoMIR13c9mPRyN9QbQSWm2Kh5n8TceeQ+KG2VhGB2CzL3palj72CJw5jeEj74kLF8lrNoMqDEAAhY1deShtnDm2KSyJt0xxvljAS+xysF77e0VpoSpKxklVcMxCB2KS29VDP3LTfDbmelTwuYvVE2pq14OFcf1ev+Qw2AsunwBBy5fKq6ltxMiWZf4H/XKBzfwDSpIMYEsPXNgAAAABJRU5ErkJggg==",
    "dungeons_gear:item/armor/spider_helmet": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABgmlDQ1BJQ0MgUHJvZmlsZQAAKM+VkUsoRFEcxn/Gc0QWZiFZ3MWwooSw1BApSmPUDBbuvWOGmntnundkY6lslYXHxmthY83WwlYp5VGysrQiNtL1P3fUTGqUU6fz6zvn+zrnOxA4yJiWW9UNlp13omMRLZ6Y1WqfCVJDiAGCuunmJqdHY5QdH7dUqPWmS2Xxv9GYXHRNqNCEh8yckxdeEO5fzecU7wiHzCU9KXwq3OnIBYXvlW4U+EVx2ueAygw5seiwcEhYS5ewUcLmkmMJ9wmHk5Yt+YF4gZOK1xRbmRXz557qhQ2L9sy00mW2McY4k0yhYbDCMhnydMlqi+ISlf1IGX+r758SlyGuZUxxjJDFQvf9qD/43a2b6u0pJDVEoPrJ897aoXYLvjY97/PQ876OoPIRLuyiP3sAg++ibxa18D40rcPZZVEztuF8A1oecrqj+1KlzEAqBa8n8k0JaL6G+rlCbz/7HN9BTLqauILdPehIS/Z8mXfXlfb25xm/PyLfgbFyrRIjJGAAAAAJcEhZcwAACxMAAAsTAQCanBgAAADLSURBVDhP7ZJNDoIwEIVHE2xZIEG7wTvg/e/CshEWFhIEAw0LZcZaW4EDmPglZX7Ie0xp4ffZmEiIo3iYdBVVKU9jCxRHUQSMMQjD0HQ/9H0PWmto29Yz2eIDxUIIK+acQ3JIKLrg+3EcTfWCDBClFK03xaWgKKWkr69BBjiSO1ae5xS7e0cRcc1d7AQu10pBc2tIFOwCyrG3xKLBOcugKEtTTduZ8lOa0k/8ZnaMeBKDHkzHhzMOdV3jRJ7OA03ifTy7D9hb6v8BeAJU51eJ0w7ZbAAAAABJRU5ErkJggg==",
    "dungeons_gear:item/armor/spider_chestplate": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABgmlDQ1BJQ0MgUHJvZmlsZQAAKM+VkUsoRFEcxn/Gc0QWZiFZ3MWwooSw1BApSmPUDBbuvWOGmntnundkY6lslYXHxmthY83WwlYp5VGysrQiNtL1P3fUTGqUU6fz6zvn+zrnOxA4yJiWW9UNlp13omMRLZ6Y1WqfCVJDiAGCuunmJqdHY5QdH7dUqPWmS2Xxv9GYXHRNqNCEh8yckxdeEO5fzecU7wiHzCU9KXwq3OnIBYXvlW4U+EVx2ueAygw5seiwcEhYS5ewUcLmkmMJ9wmHk5Yt+YF4gZOK1xRbmRXz557qhQ2L9sy00mW2McY4k0yhYbDCMhnydMlqi+ISlf1IGX+r758SlyGuZUxxjJDFQvf9qD/43a2b6u0pJDVEoPrJ897aoXYLvjY97/PQ876OoPIRLuyiP3sAg++ibxa18D40rcPZZVEztuF8A1oecrqj+1KlzEAqBa8n8k0JaL6G+rlCbz/7HN9BTLqauILdPehIS/Z8mXfXlfb25xm/PyLfgbFyrRIjJGAAAAAJcEhZcwAACxMAAAsTAQCanBgAAAEbSURBVDhPxZGhbsJQFIZvMVS0oiStLA9QB25PMIFAIKtIEGQOPYLDIsimZpa9AHJySMTm+gBUtqKi9YX/p6fpZVSNZF/S+99zz8mf03PUv2PgKMuSQRPDYKqmrUYzsG1bq8rznPm2d80ARUEQIFRpmlKTJKF6nkd1XZcaRRFNfhn4vs+C11lIPX7/qP5woKbbN8amaVLjOK4NOnypQEIYLdfqafdJE3Qi3YCu2atuN4aITl7Gj1V04Xl/oGZZRgVFUVzmgOPawHGcKtKBQXOAVJ5nmpsQg4/FnCqzwG+JARCTGphYllXK97VZ1/f3cEJtdgs0CyTRgaxt9TCgChiqTF+4aSDrBLIZvOEuw2vl+jcQyxv07hh/c1XqBIJRn1v6gwnuAAAAAElFTkSuQmCC",
    "dungeons_gear:item/totem_of_shielding": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsEAAA7BAbiRa+0AAANhSURBVFhHxZZNSFVBFMfPE3VhlPA0kIhW4koz6G1U2rSppISSwILahUQQERQIhkiF9LFoVUi7IjHEDPve1EqNfEGam0SIQkLMpBa5yMVt/ufNGc+79871ZV8/eG/mzsyZ858zZ+beVBAEFMf46ynu+PjpMz+DLZs2cln+qo7LOGqOBylbLYhEASPZKfu0QlOmlgVke8tsywqZ9qVfFlBkywh65Rpf+1opaAsQeu24bnanrUVZ8xZc6+2PV/KbnGpvSxTkBLQcOftXBAzfvpwowJsD4MPMJP/CdeHb4pytRUnq0+QJECMpXzzqo4GXzyJ16S9PV3EJtMPwPEk4AdoIE6NcqKig+6UldHX9FVfX/WIjxLWthsuB+obdkRwYOGpW/JYoO1pGmcYlk/5EB2/tsr2FMTH2tLAk7Nu2Lk8AHMJxGF+7j8Nvvq9NAJBVO2w04uCxITC2YAHC9IPGgGbHuO67bpnNDVSzbzTVWlUatFaV0ODcMqEUwuNyD1G8xzDOOQi3D879SGGVKOFUfnBcCN4I+AQAcZC0skKJFyCEhOiwgj8i4N1wAzusbHpICyN7I05BeH+BRMHZGZLmANomnU6z+JwAJB1WhdJkOpnPgPlL4+h3ZCdnbI2o+c4holpTwQmx0XDYOfjuOF/v2iAos8EIMKawkegV409TeeELr0I7zGytpqHhx/bJCDhjV363wrbkI847jmVtSwn1dJn7AyLIbqOliBUDW/KkT2ybD9PvnMNO/xBBaTdg63q6lrnOoN/2gZVjKIYI6Z5VjlDocnKl1ENg5fghlxg1rijPECVWv1oExEbbAZM7CD8cdXTnVo66cwxCn5nFNdcDd5sBGbzD5k8cHfdyY8M2+qTkhd2Cy8pWHW4LtFJMpJNO83VxPs+x2AD9jAhIFIAep+FTIBPyseEEMRN199OQqe1vaeY+AOfV759T5mbGZLPBjJXzDgeYRxyxY7M1EAF0dDR8E07fSAVIvuy5CducuzRgvLC9jS52nqQTpzvZOSYWp8DdjsgDk5x81OybUfJBohD3xcwC9KtYVgDFmDzsTK8Y6JW517e+nOzR9L2aWQCS0D7nERc2cewjySYuCSMvI+ATpPHtaRxJHyVeAUkOeF8PJEdCg6NuqxG8HyT/iv+8BUQ/ARyYDdMhK0REAAAAAElFTkSuQmCC",
    "dungeons_gear:item/love_medallion": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAkCAYAAADPRbkKAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAQuSURBVFhH1ZhNSFRRFMfvTEUjUqa1ULJItEVkVIvaSSBURqG1LDe1EcooA6FoooUYFEhlZIsIpo21rDRIW0giFCT0hRCRYWiRi4pKZCY0Xu9/5p07d67vzbvPmUx/cDz3Y97M+bgf5xmy4q2WAJ8GRdfDYWoytfsqnJaQcxhDW50TpdtIXTt7ifSJy79C1DDgzrlV1s+JxU5PiIJl0+JQ61fj58mBmqo26pQU/SFtwpfvi+jz0KBnoFm0HG8VI2NLRKzX3IGO5jwK4IbKKvF2aIDGSgvzRV3UzIkwIg+qNidExZopKaDM1gf2rJWCPkC75+4OEeuopucI53uCAsMb2+Kh6sOPQ9DOMGXGaWYkrC6bYTt6LMyroQ9SmHuPRsWRxj6S6JndlAl9+ZlSXbPdac2OMP4EWTpe8J7gLM0WZGQy7nQMIAd0YISXIfocR5419kAQ+nqeO60knJH8PFK+SAfUZcPAGF10sJxUgmaANy6jO+SHdAA/rG5UGMvRVoWdUMdU3Jz0AydR3+1dFp9IQZAObKksT9uopuC5bCiM5IvwVIF49/IN6Wf9L+geMD9G/zMw9mj7uJRozPwSA+G0G3UBkrMM5OoYDUrowZWNltdJ4rYhveZwAPAeOn8rdaP+a0LW+zoLNyoMYEdMosgOoOzAEYyyouViL43HHpymuVwUiCISzRgMcqDmYD/VNnBExc0RPfJwYOB1hJ5XHchVgejnAO2BbEqJTfYxOuN5p7A7Vr9a3i0QbkOzqH0uEKEJgwKRCnF4fMGOXqxjNw0inbyc9HN+ZGyUog7DGYoYpbyX+uqySX5PMmt4Fu2kZlJ9/k04gaDQsmqiIU+yeh9QUd8HEE0Yg+iiD20KLUHbASxnaFFxP+MSogzQWgNOyvr6J0R1vf2wkkI1qiBt4zkbbsXyJWLrRmoSyB5HV987brCj/FtGGWg/tcz68DH1SreyKC6+fc+TWgVjQB8H5eum5atk19VKOpr1TPjBn+PnoGubhvw3MQxj4T5rfQ7o4+qcymxqKxDkuZBlOQVg4oJ8uZ+x7jLNuTDnGbCxuvOeCpL19joc3p8qa23jPefmAXDA6g7tFdsiZVKkobbAcNe5DKTdqP+YsB1hpylEcfy6KG6vJ0NvVv4gQRtj/wOTQKRXozefifGTndQs+Z1PAnjMFD4GZ7uJGf3odoP+L/Rl6SR1VEN5ybjChZYHHLls39YCZWAwMULiBc+zs37gplYNwAnjJyr6Te+FdIANY0N1AdL4SDSpM6CWJTgaTYUxLWuS94B9qmDDAl73Omx8Q+IJVOa7wP4+LtEZrGfeE/rSchu/0fnZqJxOXWSOE5kcaPix0/cLCfvuyFWBaO4AcMmEjPzQCqNbmOCbG2RZIAZzADiXFDtChgNT4+eYmQ4wjiPz1XDG24EFQvpNvOAQ4i+GisAZown9uAAAAABJRU5ErkJggg==",
    "dungeons_gear:item/wind_horn": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAHYSURBVFhH7Za/TgJBEMbnrjFIpUGg4QUwhphcLYn6BvAA+AQ+gZHEF9CGjqi0QifYGF9AE4NGCiuNDSDR6iRWK996cy7HBgE5NPF+yWT/3Obm29mZzRpCCFKpndVE963rjIgiSxGn90npuETNVpNazZYcp1IpqtfrFIvHKB6LU7FYNOSHETGd1iUcDkunbHsXYTq6XnRNBU6j0ajswzmEjMtABLYObuXE0+s7JRbmKLf6QrZtS2EgvZZ2d2hZllAjAKqn1Z9FAA5hO+u2bDvPHcKRQAT608Yol8siNB+ik/uEdKgDxwBBEKHmh45MJjN+BDi8DMKshtpLu92WxmSzWWmTYGL3AGcOhoXZu3tVBPCOR8HUhbRSqQgYi0Eycl/ntFAoSJsEtwrgEC1Kr3HXcMvLe6a4J5wuPT48yhZrxz17xq0CrnsGO9OFFPkCQ91PA6MXOrmj5HJSTgAOtypIzQ2e160blrw6+u4B/FB1xH11btq4AlQnavh1zjEH43U81q39lo3dy14eCvotG7iKZ83fF7CZv3Lr3g/M87xl+O1kGDICuGp14G0Agc7QHzgbc/s3veYrO2dVHX0vIn4NgcPtFX937jDwJJs1wT0QCAgEBAL+uwCiD9kMpkoa4ZifAAAAAElFTkSuQmCC",
    "dungeons_gear:item/totem_of_soul_protection": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAAAwCAYAAAChS3wfAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsIAAA7CARUoSoAAAAQVSURBVGhD7ZlLTtxAEIY9cwpYQ4LIjguAxHI4QBAoWQzHAIks4BQRbHiIHGBmORLkAGwiIRJYwy5HmPA3/U9qyl1tN2Pz8nxSq+1+uau6qrptt4bDYRbi5OQkXCE4PT3NNjY2squrK19SzN7eXstflmJra8vN4/7+3j2LDAYDfzXOwcFB0vimAtbW1lzF0tKSuw9xeXk5UgCui8BYqQrY2dlx87i7u8tmZ2dd2eLiYmUKaPs8BwQrEj5W/1YwFSCRq4vr5xZern7VlFIAhKXgvH9O6hIeJAVB+roMRqDuICh9n1QWBLe3t4eWSYdMb39/Pzs+PjaF1n3Q/uEZ/s4G/WJgTKkAiZyLbINyjmspph0SHp1CwhNaQhFFQpFYO8yB88BzKSyveQ/BKbwsl/1DtKXwmAgEYyfeM2E1O52Ou+73+77XONivCcbodruuvUVM0SlQ4FScC/jrHBC4DNrEIfDMzEy2urpaamJYOcungVYQ2+tyKDP0TJSbLuDzMdCB5oQg+eVi3PdkGeIBQB8Cq6piVQHGkWNbWG1QHptLu2jwrz8/Zb+O/vq7R3RZ6CEoK2uWqeYbWmGSOpZ5DuBAR8sPAe/7f78Gsiz2wJhyZV2ZdsiZiLzHAjD+sByuiDLZR9N6CFJmDEBnBkkZD+jz9PUiMI5sh8myL+ssH9XnESrcEqqyd4HDw0MnPCaKJGEZ6tHOgiuilcTJU3i2s4DQTFUTPQpDSJz6kBDskLD6EJzKKcISDoKXEV4TM+enkDsK8/07xPnFub/Kc/PnJsn0ygIX0CsfU0JlLmCx8HEhl54Duh2IbWupJCvgJcCZhN8noIQq3eDVuAC//AAewiR0A1qBDqwaWgnH2tzcDM4vtw1K8+KR04IKkW5w/fva5akK4Xan/R1zCEV/ywpC7oExLAW0EYVlihFqu/55fbQrIE0SE+rY5oqYKAZAeG2uT1VCyirHYkBqfJhIAVp4or8YlcGauFYM2sV2AdTpsWKWlVOANRHLPUKDP9WUi1avqF5Stm1rbn4uF/VXllecJhkEITyDm4SmDrMnjNK9Xi8pCPI/hI7uckXlIsR2AbZjG4xhfYsMKgBACfi4gL8/IeFBlQp4KZwLQBAKw2tscbvfdp3wofr3ghkEEeGZ3jOtTqeTcwFp0oSmrbHavhUXGB2F5z/MD7VplxGCwYvAZep6M6yDMRewgl1ZJu3/EoztArCAkBA6DsDEQ+10f9xrF0n9NVY3Iwu4vbl1OSYtgx/LNSxnW7qP1f61MrKA0Gox8OFAwePn2Y8zl1PgUB9tHVQmDjSpX2zqZmQB+NWFyVNoQmFYx9XWQrJe/jKjNbHuNWL+Hm8K5kGoKUwV4PPGMlWAzxvLVAE+byxTBfi8sUwV4POGkmX/APa97n7QTFK5AAAAAElFTkSuQmCC",
    "dungeons_gear:item/golem_kit": "data:image/png;base64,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",
    "majruszsdifficulty:item/pillager_treasure_bag": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAAXNSR0IArs4c6QAAAbdJREFUOI19k09r20AQxX/rpBCKLPxPh5RWpg3yKW4L8TcIPvjSU75pj7qkh4ji+uAWQw6buJIoNtSSldoiJLjUPci7lRzRB4LV7L43O/NmBSXo9/vbsngerusKgMMyot3pUDNNvo1GALzt9QC4W61I4ph1HGuOyJMV0bIsfWCxWBTIm8mUj5OheCKQFwH4+elL4crPTt+wmUyxG3XCZaJFCgJK5Gj+C7tR56hqAPCwTgmXCXajzngW8v6FzXgWcnVzLZ70QJHDZQLLRO8p8j4KPag2mwBsJlM67Vc6O8B4FvLHqmEYBvfff3B1c/3PBUWu7wSSU/g8+lrI9Pz1S1QCAEf83kopxWGeXDNNvMtLAI5777Rd1WaTeRCQpinH7XYm5PsAVABNtiyLKIoAmAcB54MB54MB8yAAIIoifctWq4XjONvKflM+XFzgeR6P3QMde+we4Hke3bMzHTOMzCGR975mmgB6kOTtbVbvyUnhX02j7/tZCcmu1rvVSmcYDoela3U2TTN3Kq7rinUck+y+vMg+VOZ5EBBFEVJKUZgD1XEFbWvuAfm77kspy0fZcZz/PmVFVPgLa+bcPfJ2aFAAAAAASUVORK5CYII=",
    "enigmaticlegacy:item/twisted_potion": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAMAAAAoLQ9TAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAwUExURdRtSalHJdTl98yvpbPP7Jc3Fl2PwkMAnMhT0W0Aw12Qw7TQ7dyN4SIAaYyv0QAAAD/vHMcAAAAQdFJOU////////////////////wDgI10ZAAAACXBIWXMAAA7CAAAOwgEVKEqAAAAAYklEQVQoU3XM3Q6AIAgFYH9IIDXe/21TIJttnRsO3wZBPvmFEKIXGynnDNocIMZjAwEpVhbgDgmJT20GSSo1E4WxMw+ZVwZcO3LTNwpAjEzXC6URC119gYrtDlJmtDk8EbkB1hEMsgXwEosAAAAASUVORK5CYII=",
    "cnb:items/cinder_sword": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAMAAAAoLQ9TAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAeUExURQAAACkIEEgND2YTD4YxDygVGDcZIFUuNB4QEwAAADLqYnkAAAAKdFJOU////////////wCyzCzPAAAACXBIWXMAAA7DAAAOwwHHb6hkAAAAYElEQVQoU13NSRbAQAQE0Ji5/4WDHtIdu/pe8cRvLgDEEwCQ4AJmPAGwcoOoRSBlHiBmuSau2ND77k8QFR/9CeFq3v0FYa6e1Q3kmmBpA/Jffd6AXG2p0oB1bU4f/SbiBdAwB09b0+EqAAAAAElFTkSuQmCC",
    "nutritionalbalance:item/lunchbox": "data:image/png;base64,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",
    "forge:item/mask/bucket_fluid": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAAzSURBVDhPYxj6gBFKw8F/IIAysQJGIIAywQCFQ0gzDCAbguECEMBlELrto2AUDBbAwAAAv8EMBLZhZFsAAAAASUVORK5CYII=",
    "forge:item/mask/bucket_fluid_drip": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAABBSURBVDhPYxj6gBFKw8F/IIAysQJGIIAywQCFQ0gzDCAbguECEMBlELrtRAOQgSAA5ZIHKDaAYjDwLhgFuAADAwCXxxv0lnooawAAAABJRU5ErkJggg=="
  }
};
})(typeof window !== "undefined" ? window : globalThis);
