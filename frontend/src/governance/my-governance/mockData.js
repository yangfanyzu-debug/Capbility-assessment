// 性能容量简报示例数据（来自 RuoYi-Vue ruoyi-ui/mockData/res.js 的 summaryRes）
// 性能容量简报：所有集群共用同一段观测区间（2026-10-14 ~ 2026-11-12）
const SUMMARY_DATES = [
  "2026-10-14", "2026-10-15", "2026-10-16", "2026-10-17", "2026-10-18",
  "2026-10-19", "2026-10-20", "2026-10-21", "2026-10-22", "2026-10-23",
  "2026-10-24", "2026-10-25", "2026-10-26", "2026-10-27", "2026-10-28",
  "2026-10-29", "2026-10-30", "2026-10-31", "2026-11-01", "2026-11-02",
  "2026-11-03", "2026-11-04", "2026-11-05", "2026-11-06", "2026-11-07",
  "2026-11-08", "2026-11-09", "2026-11-10", "2026-11-11", "2026-11-12",
];

const summaryRes = {
  code: "0000",
  data: {
    ES: [
      {
        参照集群: "hfa-pay-elasticsearch-1@Redhat@pdata",
        同城集群: {
          "hfa-pay-elasticsearch-1@Redhat@pdata": 5,
        },
        当前集群资源: {
          Total: 5,
          cpu: 280,
          disk: 779856,
          memory: 2515,
          物理机: 5,
          虚拟机: 0,
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "2360Gb",
        },
        数据: {
          CPU使用率: [
            [
              "2026-05-14",
              "2026-05-15",
              "2026-05-16",
              "2026-05-17",
              "2026-05-18",
              "2026-08-11",
              "2026-08-12",
              "2026-08-13",
              "2026-08-14",
              "2026-08-15",
              "2026-08-16",
              "2026-08-17",
              "2026-08-18",
              "2026-08-19",
              "2026-08-20",
              "2026-08-21",
              "2026-08-22",
              "2026-08-23",
              "2026-08-24",
              "2026-08-25",
              "2026-08-26",
              "2026-08-27",
              "2026-08-28",
              "2026-08-29",
              "2026-08-30",
              "2026-08-31",
              "2026-09-01",
              "2026-09-02",
              "2026-09-03",
              "2026-09-04",
              "2026-09-05",
              "2026-09-06",
              "2026-09-07",
              "2026-09-08",
              "2026-09-09",
            ],
            [
              0.42, 0.43, 0.41, 0.42, 0.41, 0.5, 0.46, 0.49, 0.47, 0.5, 0.51,
              0.51, 0.5, 0.51, 0.49, 0.51, 0.5, 0.49, 0.48, 0.5, 0.46, 0.48,
              0.55, 0.5, 0.5, 0.52, 0.51, 0.5, 0.52, 0.51, 0.53, 0.5, 0.52,
              0.51, 0.5,
            ],
          ],
          "Filesystem space available": [
            [
              "2026-05-14",
              "2026-05-15",
              "2026-05-16",
              "2026-05-17",
              "2026-05-18",
              "2026-08-11",
              "2026-08-12",
              "2026-08-13",
              "2026-08-14",
              "2026-08-15",
              "2026-08-16",
              "2026-08-17",
              "2026-08-18",
              "2026-08-19",
              "2026-08-20",
              "2026-08-21",
              "2026-08-22",
              "2026-08-23",
              "2026-08-24",
              "2026-08-25",
              "2026-08-26",
              "2026-08-27",
              "2026-08-28",
              "2026-08-29",
              "2026-08-30",
              "2026-08-31",
              "2026-09-01",
              "2026-09-02",
              "2026-09-03",
              "2026-09-04",
              "2026-09-05",
              "2026-09-06",
              "2026-09-07",
              "2026-09-08",
              "2026-09-09",
            ],
            [
              1885.72, 1885.91, 1885.76, 1885.9, 1885.91, 1885.99, 1885.97,
              1886.07, 1886.05, 1885.89, 1886.07, 1885.97, 1885.98, 1886.08,
              1886.06, 1886.03, 1886.04, 1886, 1886.08, 1886.18, 1886.1,
              1886.13, 1886.08, 1886.02, 1886.11, 1886.17, 1885.97, 1886.12,
              1886.16, 1886.04, 1885.98, 1886.08, 1886.05, 1886.12, 1886.09,
            ],
          ],
          内存使用率: [
            [
              "2026-05-14",
              "2026-05-15",
              "2026-05-16",
              "2026-05-17",
              "2026-05-18",
              "2026-08-11",
              "2026-08-12",
              "2026-08-13",
              "2026-08-14",
              "2026-08-15",
              "2026-08-16",
              "2026-08-17",
              "2026-08-18",
              "2026-08-19",
              "2026-08-20",
              "2026-08-21",
              "2026-08-22",
              "2026-08-23",
              "2026-08-24",
              "2026-08-25",
              "2026-08-26",
              "2026-08-27",
              "2026-08-28",
              "2026-08-29",
              "2026-08-30",
              "2026-08-31",
              "2026-09-01",
              "2026-09-02",
              "2026-09-03",
              "2026-09-04",
              "2026-09-05",
              "2026-09-06",
              "2026-09-07",
              "2026-09-08",
              "2026-09-09",
            ],
            [
              217.46, 217.49, 217.5, 217.51, 217.53, 218.52, 218.51, 218.53,
              218.53, 218.55, 218.56, 218.55, 218.59, 218.6, 218.61, 218.62,
              218.65, 218.66, 218.67, 218.69, 218.7, 218.73, 218.73, 218.75,
              218.76, 218.76, 218.75, 218.76, 218.77, 218.78, 218.78, 218.8,
              218.82, 218.82, 218.83,
            ],
          ],
        },
        本地集群信息: [
          {
            component: "pay-es",
            cpu: 64,
            disk: 243364,
            hostname: "hfa-pay-es-002-kzx",
            idc: "HF-ZB",
            ip: "27.129.2.174",
            memory: 503,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "210235A3TH621AVM004",
            vip: null,
          },
          {
            component: "pay-es",
            cpu: 49,
            disk: 2548,
            hostname: "hfa-pay-es-005-kzx",
            idc: "HF-ZB",
            ip: "27.129.2.171",
            memory: 503,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102310YJW6TK100076",
            vip: null,
          },
          {
            component: "pay-es",
            cpu: 64,
            disk: 243364,
            hostname: "hfa-pay-es-003-kzx",
            idc: "HF-ZB",
            ip: "27.129.2.175",
            memory: 503,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "210235A3TH621AVM00J5",
            vip: null,
          },
          {
            component: "pay-es",
            cpu: 64,
            disk: 243364,
            hostname: "hfa-pay-es-001-kzx",
            idc: "HF-ZB",
            ip: "27.129.2.173",
            memory: 503,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102310YJW6TK100074",
            vip: null,
          },
          {
            component: "pay-es",
            cpu: 48,
            disk: 24279,
            hostname: "hfa-pay-es-004-kzx",
            idc: "HF-ZB",
            ip: "27.129.2.184",
            memory: 503,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102310YJW6TK100092",
            vip: null,
          },
        ],
        算法: {
          CPU使用率: {
            增速: 0.19,
            建议值: "0.51 * 1.19/70 * 100=0.8670000000000001",
            浮动比: 1.39,
            阈值: 70,
          },
          "Filesystem space available": {
            增速: 0,
            建议值: "1886.14 * 1.0/80 * 100=2357.675",
            浮动比: 1,
            阈值: 80,
          },
          内存使用率: {
            增速: 0.01,
            建议值: "218.81 * 1.01/90 * 100=276.24762499999997",
            浮动比: 1.01,
            阈值: 80,
          },
        },
      },
    ],
    HADOOP: [
      {
        参照集群: "hfa-pay-hadoop-1@Redhat@pdata",
        同城集群: {
          "hfa-pay-hadoop-1@Redhat@pdata": 3
        },
        当前集群资源: {
          Total: 3,
          cpu: 96,
          disk: 270191,
          memory: 791,
          物理机: 3,
          虚拟机: 0
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "1740Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.57, 0.58, 0.6, 0.63, 0.65, 0.65, 0.63, 0.66, 0.68, 0.67, 0.69, 0.7,
              0.73, 0.71, 0.75, 0.77, 0.75, 0.75, 0.74, 0.77, 0.75, 0.75, 0.78, 0.8,
              0.81, 0.84, 0.85, 0.86, 0.87, 0.89
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              1072.3, 1105.32, 1107.84, 1127.24, 1107.3, 1115.55, 1140.42, 1136.04,
              1158.56, 1153.66, 1121.96, 1138.26, 1150.04, 1152.34, 1121.62, 1116.95,
              1091.2, 1100.01, 1084.16, 1061.36, 1097.51, 1117.03, 1104.2, 1114.23,
              1117.58, 1097.76, 1071.71, 1102.65, 1120.21, 1097.83
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              123.07, 124.11, 123.78, 124.38, 124.37, 124.11, 124.38, 125, 125.08,
              125.68, 125.83, 126.62, 127.76, 127.64, 128.84, 129.18, 129.93, 130.1,
              131.19, 131.44, 131.9, 133.47, 133.13, 134.01, 134.49, 136.03, 135.94,
              136.66, 137.23, 137.2
            ]
          ]
        },
        本地集群信息: [
          {
            component: "pay-hadoop",
            cpu: 16,
            disk: 243364,
            hostname: "hfa-pay-hdp-101-kzx",
            idc: "BJ-ZB",
            ip: "27.129.3.112",
            memory: 256,
            mtype: "p",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102549396753311",
            vip: null
          },
          {
            component: "pay-hadoop",
            cpu: 48,
            disk: 2548,
            hostname: "hfa-pay-hdp-102-kzx",
            idc: "BJ-ZB",
            ip: "27.129.13.173",
            memory: 503,
            mtype: "p",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102829998254776",
            vip: null
          },
          {
            component: "pay-hadoop",
            cpu: 32,
            disk: 24279,
            hostname: "hfa-pay-hdp-103-kzx",
            idc: "BJ-ZB",
            ip: "27.129.3.88",
            memory: 32,
            mtype: "p",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102383676528930",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.56,
            建议值: "0.89 * 1.56/70 * 100=1.9834285714285715",
            浮动比: 1.76,
            阈值: 70
          },
          "Filesystem space available": {
            增速: 0.02,
            建议值: "1158.56 * 1.02/80 * 100=1477.164",
            浮动比: 1.22,
            阈值: 80
          },
          内存使用率: {
            增速: 0.11,
            建议值: "137.23 * 1.11/80 * 100=190.40662500000002",
            浮动比: 1.31,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-credit-hadoop-2@Redhat@pdata",
        同城集群: {
          "hfa-credit-hadoop-2@Redhat@pdata": 4
        },
        当前集群资源: {
          Total: 4,
          cpu: 176,
          disk: 2000,
          memory: 288,
          物理机: 4,
          虚拟机: 0
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "10Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.44, 0.45, 0.43, 0.43, 0.43, 0.44, 0.43, 0.44, 0.42, 0.42, 0.41, 0.39,
              0.4, 0.42, 0.43, 0.44, 0.47, 0.44, 0.46, 0.48, 0.5, 0.51, 0.51, 0.54,
              0.53, 0.53, 0.55, 0.55, 0.55, 0.56
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              6.14, 6.14, 5.98, 6.04, 6.19, 6.11, 6.05, 5.98, 6.03, 6.08, 6.1, 6.06,
              6.03, 6.09, 6.13, 5.95, 6.09, 5.93, 5.86, 5.69, 5.55, 5.48, 5.58, 5.7,
              5.67, 5.73, 5.79, 5.84, 5.99, 6
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              36.15, 36.51, 36.71, 36.88, 37.2, 37.51, 37.6, 37.99, 38.27, 38.33,
              38.27, 38.57, 38.55, 38.62, 38.73, 38.68, 38.56, 38.66, 39.03, 39.13,
              39.45, 39.67, 39.68, 39.6, 39.74, 39.92, 40.15, 40.51, 40.89, 41.28
            ]
          ]
        },
        本地集群信息: [
          {
            component: "credit-hadoop",
            cpu: 16,
            disk: 500,
            hostname: "hfa-credit-hdp-104-kzx",
            idc: "HF-ZB",
            ip: "27.129.2.12",
            memory: 32,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102298781216144",
            vip: null
          },
          {
            component: "credit-hadoop",
            cpu: 64,
            disk: 500,
            hostname: "hfa-credit-hdp-105-kzx",
            idc: "HF-ZB",
            ip: "27.129.14.185",
            memory: 64,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102220821499824",
            vip: null
          },
          {
            component: "credit-hadoop",
            cpu: 64,
            disk: 500,
            hostname: "hfa-credit-hdp-106-kzx",
            idc: "HF-ZB",
            ip: "27.129.3.61",
            memory: 64,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102193341612815",
            vip: null
          },
          {
            component: "credit-hadoop",
            cpu: 32,
            disk: 500,
            hostname: "hfa-credit-hdp-107-kzx",
            idc: "HF-ZB",
            ip: "27.129.9.32",
            memory: 128,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102866423964500",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.27,
            建议值: "0.56 * 1.27/70 * 100=1.016",
            浮动比: 1.47,
            阈值: 70
          },
          "Filesystem space available": {
            增速: -0.02,
            建议值: "6.19 * 0.98/80 * 100=7.58275",
            浮动比: 1.18,
            阈值: 80
          },
          内存使用率: {
            增速: 0.14,
            建议值: "41.28 * 1.14/80 * 100=58.824",
            浮动比: 1.34,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-account-hadoop-3@Redhat@pdata",
        同城集群: {
          "hfa-account-hadoop-3@Redhat@pdata": 3
        },
        当前集群资源: {
          Total: 3,
          cpu: 112,
          disk: 7644,
          memory: 416,
          物理机: 3,
          虚拟机: 0
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "60Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.47, 0.48, 0.49, 0.52, 0.51, 0.5, 0.49, 0.47, 0.48, 0.47, 0.47, 0.51,
              0.53, 0.52, 0.53, 0.56, 0.56, 0.55, 0.57, 0.59, 0.62, 0.61, 0.59, 0.58,
              0.58, 0.56, 0.59, 0.58, 0.59, 0.57
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              31.44, 31.91, 32.89, 33.73, 33.7, 33.26, 32.79, 32.7, 33.54, 34.16,
              34.81, 35.47, 36.24, 36.06, 36.69, 35.96, 36.35, 35.82, 35.78, 35.73,
              34.97, 35.76, 35.78, 35.36, 34.82, 34.94, 35.1, 36.11, 35.2, 35.28
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              62.23, 62.27, 62.9, 62.7, 63.04, 63, 63.62, 64.09, 64.27, 65.06, 65.3,
              65.22, 65.28, 65.67, 65.66, 66.47, 66.74, 66.8, 67.53, 67.57, 68.06,
              67.95, 68.34, 68.72, 68.73, 69.13, 69.37, 69.35, 69.92, 70.09
            ]
          ]
        },
        本地集群信息: [
          {
            component: "account-hadoop",
            cpu: 48,
            disk: 2548,
            hostname: "hfa-account-hdp-108-kzx",
            idc: "HF-ZB",
            ip: "27.129.17.158",
            memory: 32,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102484474301338",
            vip: null
          },
          {
            component: "account-hadoop",
            cpu: 32,
            disk: 2548,
            hostname: "hfa-account-hdp-109-kzx",
            idc: "HF-ZB",
            ip: "27.129.1.18",
            memory: 256,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102946197390556",
            vip: null
          },
          {
            component: "account-hadoop",
            cpu: 32,
            disk: 2548,
            hostname: "hfa-account-hdp-110-kzx",
            idc: "HF-ZB",
            ip: "27.129.10.147",
            memory: 128,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102816618710756",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.21,
            建议值: "0.62 * 1.21/70 * 100=1.0717142857142856",
            浮动比: 1.41,
            阈值: 70
          },
          "Filesystem space available": {
            增速: 0.12,
            建议值: "36.69 * 1.12/80 * 100=51.36600000000001",
            浮动比: 1.32,
            阈值: 80
          },
          内存使用率: {
            增速: 0.13,
            建议值: "70.09 * 1.13/80 * 100=99.002125",
            浮动比: 1.33,
            阈值: 80
          }
        }
      }
    ],
    JAVA微服务: [
      {
        参照集群: "hfa-pay-java-1@Redhat@pdata",
        同城集群: {
          "hfa-pay-java-1@Redhat@pdata": 5
        },
        当前集群资源: {
          Total: 5,
          cpu: 128,
          disk: 331979,
          memory: 1893,
          物理机: 5,
          虚拟机: 0
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "1200Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.28, 0.26, 0.29, 0.31, 0.32, 0.31, 0.32, 0.32, 0.31, 0.34, 0.33, 0.33,
              0.33, 0.34, 0.32, 0.32, 0.29, 0.31, 0.29, 0.3, 0.33, 0.33, 0.34, 0.32,
              0.35, 0.35, 0.36, 0.37, 0.38, 0.41
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              778.36, 771.11, 766.03, 777.26, 800.15, 784.48, 772.52, 755.09, 732.22,
              708.44, 717.9, 724.82, 724.14, 715.46, 727.41, 727.82, 709.42, 705.39,
              709.82, 703.5, 691.13, 714.64, 700.05, 716.46, 739.86, 756.23, 760.97,
              744.58, 738.7, 745.23
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              202.36, 204.48, 204.54, 205.77, 206.17, 206.12, 206.09, 205.97, 207.59,
              207.44, 209.29, 208.86, 209.9, 210.81, 211.33, 210.69, 212.93, 213.82,
              214.16, 215.43, 215.27, 215.88, 216.4, 215.98, 217.71, 217.58, 216.96,
              218.14, 219.72, 221.34
            ]
          ]
        },
        本地集群信息: [
          {
            component: "pay-java",
            cpu: 16,
            disk: 102400,
            hostname: "hfa-pay-java-111-kzx",
            idc: "SH-ZB",
            ip: "27.129.19.52",
            memory: 128,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102623310327529",
            vip: null
          },
          {
            component: "pay-java",
            cpu: 16,
            disk: 500,
            hostname: "hfa-pay-java-112-kzx",
            idc: "SH-ZB",
            ip: "27.129.20.195",
            memory: 256,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102166124373674",
            vip: null
          },
          {
            component: "pay-java",
            cpu: 48,
            disk: 102400,
            hostname: "hfa-pay-java-113-kzx",
            idc: "SH-ZB",
            ip: "27.129.30.128",
            memory: 503,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102246783018112",
            vip: null
          },
          {
            component: "pay-java",
            cpu: 32,
            disk: 102400,
            hostname: "hfa-pay-java-114-kzx",
            idc: "SH-ZB",
            ip: "27.129.4.90",
            memory: 503,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102440075993537",
            vip: null
          },
          {
            component: "pay-java",
            cpu: 16,
            disk: 24279,
            hostname: "hfa-pay-java-115-kzx",
            idc: "SH-ZB",
            ip: "27.129.13.8",
            memory: 503,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102806142807006",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.46,
            建议值: "0.41 * 1.46/70 * 100=0.855142857142857",
            浮动比: 1.66,
            阈值: 70
          },
          "Filesystem space available": {
            增速: -0.04,
            建议值: "800.15 * 0.96/80 * 100=960.18",
            浮动比: 1.16,
            阈值: 80
          },
          内存使用率: {
            增速: 0.09,
            建议值: "221.34 * 1.09/80 * 100=301.57575",
            浮动比: 1.29,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-credit-java-2@Redhat@pdata",
        同城集群: {
          "hfa-credit-java-2@Redhat@pdata": 3
        },
        当前集群资源: {
          Total: 3,
          cpu: 192,
          disk: 291922,
          memory: 352,
          物理机: 2,
          虚拟机: 1
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "1830Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.39, 0.42, 0.45, 0.44, 0.44, 0.45, 0.43, 0.41, 0.4, 0.44, 0.41, 0.44,
              0.45, 0.44, 0.46, 0.49, 0.51, 0.49, 0.51, 0.51, 0.54, 0.57, 0.59, 0.58,
              0.61, 0.63, 0.64, 0.63, 0.65, 0.67
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              1172.33, 1202.96, 1169.28, 1135.37, 1126.52, 1142.7, 1137.48, 1166.68,
              1146.95, 1148.83, 1114.64, 1137.83, 1129.86, 1115.93, 1133.94, 1172.82,
              1154.76, 1185.84, 1163.33, 1185.41, 1158.81, 1162.61, 1164.74, 1180.7,
              1217.19, 1186.76, 1184.52, 1191.27, 1209.11, 1211.06
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              70.01, 69.82, 70.13, 70.11, 70.37, 70.31, 70.95, 71.09, 71.76, 71.54,
              71.8, 71.85, 72.36, 72.98, 73.63, 74.13, 74.42, 74.72, 74.67, 75.09,
              75.08, 75.38, 75.68, 75.88, 76.54, 76.57, 76.53, 76.55, 76.73, 76.82
            ]
          ]
        },
        本地集群信息: [
          {
            component: "credit-java",
            cpu: 64,
            disk: 243364,
            hostname: "hfa-credit-java-116-kzx",
            idc: "HF-ZB",
            ip: "27.129.26.225",
            memory: 256,
            mtype: "v",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102530573368072",
            vip: null
          },
          {
            component: "credit-java",
            cpu: 64,
            disk: 24279,
            hostname: "hfa-credit-java-117-kzx",
            idc: "HF-ZB",
            ip: "27.129.15.207",
            memory: 32,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102485780596733",
            vip: null
          },
          {
            component: "credit-java",
            cpu: 64,
            disk: 24279,
            hostname: "hfa-credit-java-118-kzx",
            idc: "HF-ZB",
            ip: "27.129.18.67",
            memory: 64,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102209502339363",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.72,
            建议值: "0.67 * 1.72/70 * 100=1.6462857142857144",
            浮动比: 1.92,
            阈值: 70
          },
          "Filesystem space available": {
            增速: 0.03,
            建议值: "1217.19 * 1.03/80 * 100=1567.1321249999999",
            浮动比: 1.23,
            阈值: 80
          },
          内存使用率: {
            增速: 0.1,
            建议值: "76.82 * 1.1/80 * 100=105.62749999999998",
            浮动比: 1.3,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-account-java-3@Redhat@pdata",
        同城集群: {
          "hfa-account-java-3@Redhat@pdata": 2
        },
        当前集群资源: {
          Total: 2,
          cpu: 80,
          disk: 3048,
          memory: 160,
          物理机: 2,
          虚拟机: 0
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "30Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.45, 0.47, 0.49, 0.49, 0.47, 0.47, 0.51, 0.53, 0.51, 0.55, 0.58, 0.56,
              0.56, 0.57, 0.6, 0.63, 0.63, 0.66, 0.66, 0.65, 0.67, 0.69, 0.72, 0.7,
              0.73, 0.71, 0.73, 0.71, 0.69, 0.7
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              18.72, 18.24, 18.45, 19.03, 19.47, 19.93, 20.29, 20.37, 19.97, 19.55,
              19.43, 19.82, 19.84, 19.37, 19.4, 19.28, 19.16, 19.05, 19.25, 19.59,
              19.08, 18.77, 19.38, 19.54, 19.09, 19.23, 19.37, 18.91, 18.89, 18.86
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              41.1, 41.41, 41.52, 41.71, 41.87, 42.08, 42.28, 42.72, 42.61, 42.66,
              42.61, 42.49, 42.7, 42.74, 42.99, 43.03, 43.35, 43.81, 43.96, 44.04,
              44.15, 44.44, 44.33, 44.43, 44.74, 44.66, 45.04, 45.2, 45.57, 45.95
            ]
          ]
        },
        本地集群信息: [
          {
            component: "account-java",
            cpu: 16,
            disk: 2548,
            hostname: "hfa-account-java-119-kzx",
            idc: "SH-ZB",
            ip: "27.129.25.192",
            memory: 32,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102626822471618",
            vip: null
          },
          {
            component: "account-java",
            cpu: 64,
            disk: 500,
            hostname: "hfa-account-java-120-kzx",
            idc: "SH-ZB",
            ip: "27.129.1.21",
            memory: 128,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102602340579032",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.56,
            建议值: "0.73 * 1.56/70 * 100=1.626857142857143",
            浮动比: 1.76,
            阈值: 70
          },
          "Filesystem space available": {
            增速: 0.01,
            建议值: "20.37 * 1.01/80 * 100=25.717125000000003",
            浮动比: 1.21,
            阈值: 80
          },
          内存使用率: {
            增速: 0.12,
            建议值: "45.95 * 1.12/80 * 100=64.33000000000001",
            浮动比: 1.32,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-loan-java-4@Redhat@pdata",
        同城集群: {
          "hfa-loan-java-4@Redhat@pdata": 4
        },
        当前集群资源: {
          Total: 4,
          cpu: 176,
          disk: 513555,
          memory: 288,
          物理机: 2,
          虚拟机: 2
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "2730Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.43, 0.45, 0.47, 0.46, 0.48, 0.5, 0.53, 0.51, 0.54, 0.55, 0.55, 0.53,
              0.56, 0.55, 0.58, 0.58, 0.57, 0.55, 0.58, 0.59, 0.61, 0.64, 0.65, 0.66,
              0.66, 0.64, 0.66, 0.68, 0.71, 0.72
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              1566.93, 1623.14, 1582.26, 1599.7, 1603.62, 1595.2, 1612.26, 1636.75,
              1635.07, 1658.93, 1672.3, 1671.7, 1692.81, 1647.39, 1689.14, 1696.8,
              1706.07, 1728.25, 1764.25, 1770.04, 1822.48, 1784.72, 1762.47, 1732.93,
              1729.38, 1777, 1775.01, 1770.92, 1739.2, 1771.21
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              43.59, 43.96, 44.3, 44.48, 44.73, 44.97, 44.91, 45.29, 45.43, 45.5,
              45.82, 45.99, 45.91, 46.32, 46.31, 46.57, 46.6, 46.57, 46.55, 46.5, 46.7,
              46.62, 46.97, 47.21, 47.46, 47.63, 47.58, 47.7, 47.92, 48.25
            ]
          ]
        },
        本地集群信息: [
          {
            component: "loan-java",
            cpu: 64,
            disk: 24279,
            hostname: "hfa-loan-java-121-kzx",
            idc: "BJ-ZB",
            ip: "27.129.19.101",
            memory: 64,
            mtype: "v",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102433460354804",
            vip: "27.129.12.151"
          },
          {
            component: "loan-java",
            cpu: 32,
            disk: 243364,
            hostname: "hfa-loan-java-122-kzx",
            idc: "BJ-ZB",
            ip: "27.129.14.158",
            memory: 128,
            mtype: "v",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102362585574388",
            vip: "27.129.8.49"
          },
          {
            component: "loan-java",
            cpu: 32,
            disk: 243364,
            hostname: "hfa-loan-java-123-kzx",
            idc: "BJ-ZB",
            ip: "27.129.26.220",
            memory: 32,
            mtype: "p",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102836177051067",
            vip: null
          },
          {
            component: "loan-java",
            cpu: 48,
            disk: 2548,
            hostname: "hfa-loan-java-124-kzx",
            idc: "BJ-ZB",
            ip: "27.129.6.238",
            memory: 64,
            mtype: "p",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102967899203300",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.67,
            建议值: "0.72 * 1.67/70 * 100=1.7177142857142857",
            浮动比: 1.87,
            阈值: 70
          },
          "Filesystem space available": {
            增速: 0.13,
            建议值: "1822.48 * 1.13/80 * 100=2574.2529999999997",
            浮动比: 1.33,
            阈值: 80
          },
          内存使用率: {
            增速: 0.11,
            建议值: "48.25 * 1.11/80 * 100=66.946875",
            浮动比: 1.31,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-risk-java-5@Redhat@pdata",
        同城集群: {
          "hfa-risk-java-5@Redhat@pdata": 5
        },
        当前集群资源: {
          Total: 5,
          cpu: 128,
          disk: 514055,
          memory: 855,
          物理机: 5,
          虚拟机: 0
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "2090Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.46, 0.44, 0.45, 0.43, 0.42, 0.43, 0.44, 0.44, 0.46, 0.48, 0.49, 0.52,
              0.51, 0.53, 0.51, 0.51, 0.52, 0.52, 0.5, 0.51, 0.5, 0.52, 0.49, 0.52,
              0.49, 0.52, 0.53, 0.56, 0.58, 0.59
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              1249.15, 1235.8, 1269.05, 1255.91, 1298.12, 1262.32, 1306.21, 1280.8,
              1302.34, 1313.19, 1338.48, 1310.65, 1331.36, 1356.32, 1388.31, 1392.22,
              1367.4, 1377.18, 1368.31, 1375.72, 1365.53, 1345.58, 1373.79, 1381.63,
              1387.27, 1364.87, 1370.34, 1340.72, 1357.54, 1326.55
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              95.84, 95.54, 95.57, 96.49, 96.82, 96.54, 96.58, 96.45, 96.29, 96.43,
              96.87, 96.64, 97.42, 97.17, 98, 98.62, 99.3, 100.05, 100.51, 101.34,
              102.36, 102.33, 102.21, 102.35, 103.14, 103.08, 102.85, 102.78, 102.51,
              103.14
            ]
          ]
        },
        本地集群信息: [
          {
            component: "risk-java",
            cpu: 16,
            disk: 2548,
            hostname: "hfa-risk-java-125-kzx",
            idc: "SH-ZB",
            ip: "27.129.18.124",
            memory: 128,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102103580981492",
            vip: null
          },
          {
            component: "risk-java",
            cpu: 48,
            disk: 243364,
            hostname: "hfa-risk-java-126-kzx",
            idc: "SH-ZB",
            ip: "27.129.1.31",
            memory: 503,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102159946799278",
            vip: null
          },
          {
            component: "risk-java",
            cpu: 16,
            disk: 243364,
            hostname: "hfa-risk-java-127-kzx",
            idc: "SH-ZB",
            ip: "27.129.26.12",
            memory: 128,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102692110061645",
            vip: null
          },
          {
            component: "risk-java",
            cpu: 16,
            disk: 500,
            hostname: "hfa-risk-java-128-kzx",
            idc: "SH-ZB",
            ip: "27.129.24.113",
            memory: 64,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102997611761093",
            vip: null
          },
          {
            component: "risk-java",
            cpu: 32,
            disk: 24279,
            hostname: "hfa-risk-java-129-kzx",
            idc: "SH-ZB",
            ip: "27.129.22.187",
            memory: 32,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102550524830818",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.28,
            建议值: "0.59 * 1.28/70 * 100=1.0788571428571427",
            浮动比: 1.48,
            阈值: 70
          },
          "Filesystem space available": {
            增速: 0.06,
            建议值: "1392.22 * 1.06/80 * 100=1844.6915000000001",
            浮动比: 1.26,
            阈值: 80
          },
          内存使用率: {
            增速: 0.08,
            建议值: "103.14 * 1.08/80 * 100=139.239",
            浮动比: 1.28,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-fund-java-6@Redhat@pdata",
        同城集群: {
          "hfa-fund-java-6@Redhat@pdata": 3
        },
        当前集群资源: {
          Total: 3,
          cpu: 112,
          disk: 29375,
          memory: 448,
          物理机: 3,
          虚拟机: 0
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "210Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.38, 0.38, 0.41, 0.41, 0.42, 0.45, 0.43, 0.42, 0.43, 0.46, 0.47, 0.46,
              0.44, 0.45, 0.45, 0.47, 0.5, 0.49, 0.51, 0.52, 0.5, 0.53, 0.55, 0.56,
              0.54, 0.54, 0.54, 0.53, 0.52, 0.54
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              120.92, 121.54, 123.37, 124.03, 125.02, 128.77, 129.93, 130.42, 130.23,
              132.72, 135.65, 136.34, 137.36, 135.62, 139.5, 138.83, 143.1, 141.85,
              140.2, 137.81, 136.34, 133.06, 131.48, 134.7, 131.24, 128.96, 128.34,
              128.38, 129.22, 129.73
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              63.97, 64.75, 64.64, 64.55, 64.47, 64.28, 64.69, 64.77, 64.96, 65.08,
              65.5, 65.37, 65.88, 65.7, 66.22, 66.67, 67.35, 67.46, 67.51, 68.21,
              68.86, 69.54, 69.91, 70.33, 70.23, 71.11, 71.5, 71.52, 72.26, 72.69
            ]
          ]
        },
        本地集群信息: [
          {
            component: "fund-java",
            cpu: 32,
            disk: 2548,
            hostname: "hfa-fund-java-130-kzx",
            idc: "SH-ZB",
            ip: "27.129.18.44",
            memory: 256,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102712579011917",
            vip: null
          },
          {
            component: "fund-java",
            cpu: 48,
            disk: 24279,
            hostname: "hfa-fund-java-131-kzx",
            idc: "SH-ZB",
            ip: "27.129.14.183",
            memory: 128,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102026292115449",
            vip: null
          },
          {
            component: "fund-java",
            cpu: 32,
            disk: 2548,
            hostname: "hfa-fund-java-132-kzx",
            idc: "SH-ZB",
            ip: "27.129.12.101",
            memory: 64,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102126327753067",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.42,
            建议值: "0.56 * 1.42/70 * 100=1.136",
            浮动比: 1.62,
            阈值: 70
          },
          "Filesystem space available": {
            增速: 0.07,
            建议值: "143.1 * 1.07/80 * 100=191.39624999999998",
            浮动比: 1.27,
            阈值: 80
          },
          内存使用率: {
            增速: 0.14,
            建议值: "72.69 * 1.14/80 * 100=103.58324999999999",
            浮动比: 1.34,
            阈值: 80
          }
        }
      }
    ],
    MYSQL: [
      {
        参照集群: "hfa-pay-mysql-1@Redhat@pdata",
        同城集群: {
          "hfa-pay-mysql-1@Redhat@pdata": 4
        },
        当前集群资源: {
          Total: 4,
          cpu: 96,
          disk: 489776,
          memory: 1326,
          物理机: 3,
          虚拟机: 1
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "2280Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.58, 0.6, 0.6, 0.6, 0.58, 0.59, 0.61, 0.61, 0.63, 0.63, 0.61, 0.63,
              0.65, 0.66, 0.66, 0.67, 0.67, 0.69, 0.69, 0.69, 0.68, 0.7, 0.72, 0.74,
              0.73, 0.71, 0.69, 0.67, 0.66, 0.65
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              1470.75, 1464.37, 1430.04, 1433.35, 1439.43, 1434.15, 1390.74, 1428.96,
              1405.97, 1419.1, 1393.29, 1375, 1415.31, 1438.41, 1395.56, 1443.21,
              1480.77, 1448.03, 1426.01, 1474.48, 1477.1, 1522.09, 1481.91, 1468.95,
              1440.14, 1417.65, 1395.96, 1361.43, 1332.17, 1313.13
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              140.11, 141.61, 141.98, 143.16, 142.85, 142.42, 142.99, 144.8, 145.92,
              146.1, 147.95, 147.86, 147.32, 149.02, 150.14, 150.85, 152.04, 152.2,
              153.77, 153.74, 154.05, 154.06, 154.6, 156.19, 157.03, 157.79, 158.3,
              159, 158.88, 158.76
            ]
          ]
        },
        本地集群信息: [
          {
            component: "pay-mysql",
            cpu: 16,
            disk: 243364,
            hostname: "hfa-pay-mysql-133-kzx",
            idc: "HF-ZB",
            ip: "27.129.14.120",
            memory: 256,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102649755954742",
            vip: null
          },
          {
            component: "pay-mysql",
            cpu: 32,
            disk: 500,
            hostname: "hfa-pay-mysql-134-kzx",
            idc: "HF-ZB",
            ip: "27.129.26.40",
            memory: 64,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102723443269729",
            vip: null
          },
          {
            component: "pay-mysql",
            cpu: 16,
            disk: 2548,
            hostname: "hfa-pay-mysql-135-kzx",
            idc: "HF-ZB",
            ip: "27.129.29.178",
            memory: 503,
            mtype: "v",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102992291927337",
            vip: null
          },
          {
            component: "pay-mysql",
            cpu: 32,
            disk: 243364,
            hostname: "hfa-pay-mysql-136-kzx",
            idc: "HF-ZB",
            ip: "27.129.7.111",
            memory: 503,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102403068423271",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.12,
            建议值: "0.74 * 1.12/70 * 100=1.1840000000000002",
            浮动比: 1.32,
            阈值: 70
          },
          "Filesystem space available": {
            增速: -0.11,
            建议值: "1522.09 * 0.89/80 * 100=1693.325125",
            浮动比: 1.09,
            阈值: 80
          },
          内存使用率: {
            增速: 0.13,
            建议值: "159 * 1.13/80 * 100=224.5875",
            浮动比: 1.33,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-credit-mysql-2@Redhat@pdata",
        同城集群: {
          "hfa-credit-mysql-2@Redhat@pdata": 4
        },
        当前集群资源: {
          Total: 4,
          cpu: 176,
          disk: 29875,
          memory: 727,
          物理机: 3,
          虚拟机: 1
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "150Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.39, 0.41, 0.41, 0.44, 0.45, 0.43, 0.43, 0.44, 0.45, 0.46, 0.48, 0.5,
              0.49, 0.52, 0.54, 0.52, 0.54, 0.56, 0.58, 0.6, 0.6, 0.58, 0.59, 0.6, 0.6,
              0.62, 0.61, 0.59, 0.59, 0.6
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              87, 90.16, 88.79, 89.94, 88.79, 91.88, 89.78, 91.93, 91.98, 91.17, 92.5,
              93.62, 90.99, 89.53, 87.19, 89.74, 91.97, 92.55, 92.37, 94.13, 96.73,
              94.85, 95.24, 94.56, 95.42, 96.5, 93.88, 94.71, 93.27, 91.42
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              96.65, 97.68, 98.21, 98.9, 98.74, 98.72, 99.49, 99.68, 99.44, 99.1,
              99.88, 100.78, 101.83, 102.9, 103.55, 103.44, 103.47, 103.79, 103.91,
              104.49, 104.67, 104.65, 105.33, 106.42, 107.29, 108.26, 108.13, 108.39,
              109.03, 109.13
            ]
          ]
        },
        本地集群信息: [
          {
            component: "credit-mysql",
            cpu: 48,
            disk: 24279,
            hostname: "hfa-credit-mysql-137-kzx",
            idc: "HF-ZB",
            ip: "27.129.4.25",
            memory: 128,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102849244296550",
            vip: null
          },
          {
            component: "credit-mysql",
            cpu: 64,
            disk: 2548,
            hostname: "hfa-credit-mysql-138-kzx",
            idc: "HF-ZB",
            ip: "27.129.15.245",
            memory: 32,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102216349482536",
            vip: null
          },
          {
            component: "credit-mysql",
            cpu: 32,
            disk: 500,
            hostname: "hfa-credit-mysql-139-kzx",
            idc: "HF-ZB",
            ip: "27.129.23.114",
            memory: 64,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102137433052062",
            vip: null
          },
          {
            component: "credit-mysql",
            cpu: 32,
            disk: 2548,
            hostname: "hfa-credit-mysql-140-kzx",
            idc: "HF-ZB",
            ip: "27.129.15.138",
            memory: 503,
            mtype: "v",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102936462640762",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.54,
            建议值: "0.62 * 1.54/70 * 100=1.364",
            浮动比: 1.74,
            阈值: 70
          },
          "Filesystem space available": {
            增速: 0.05,
            建议值: "96.73 * 1.05/80 * 100=126.958125",
            浮动比: 1.25,
            阈值: 80
          },
          内存使用率: {
            增速: 0.13,
            建议值: "109.13 * 1.13/80 * 100=154.14612499999998",
            浮动比: 1.33,
            阈值: 80
          }
        }
      }
    ],
    NGINX: [
      {
        参照集群: "hfa-pay-nginx-1@Redhat@pdata",
        集群组名: "PAY-NGINX-A",
        同城集群: {
          "hfa-pay-nginx-1@Redhat@pdata": 2
        },
        当前集群资源: {
          Total: 2,
          cpu: 80,
          disk: 102900,
          memory: 288,
          物理机: 1,
          虚拟机: 1
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "1020Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.54, 0.55, 0.54, 0.57, 0.54, 0.56, 0.56, 0.55, 0.53, 0.54, 0.57, 0.6,
              0.59, 0.62, 0.61, 0.62, 0.65, 0.65, 0.67, 0.65, 0.68, 0.68, 0.68, 0.67,
              0.69, 0.72, 0.72, 0.73, 0.72, 0.73
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              635.53, 658.08, 670.99, 664.65, 652.98, 640.94, 630.5, 626.35, 644.75,
              640.81, 651.44, 642.22, 635.2, 642.58, 648.59, 647.26, 646.82, 645.28,
              637.93, 629.99, 650, 661.26, 656.27, 642.62, 651.95, 667.51, 669.55,
              680.44, 662.3, 656.46
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              75.03, 74.77, 74.85, 74.92, 75.61, 75.58, 75.51, 75.87, 76.51, 77.18,
              77.62, 78.3, 78.18, 78.83, 78.66, 79.14, 79.76, 79.63, 80, 80.19, 80.92,
              81.34, 81.3, 82.01, 82.05, 82.8, 83.28, 83.97, 84.54, 84.28
            ]
          ]
        },
        本地集群信息: [
          {
            component: "pay-nginx",
            cpu: 48,
            disk: 500,
            hostname: "hfa-pay-nginx-141-kzx",
            idc: "HF-ZB",
            ip: "27.129.19.23",
            memory: 256,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102955984234809",
            vip: null
          },
          {
            component: "pay-nginx",
            cpu: 32,
            disk: 102400,
            hostname: "hfa-pay-nginx-142-kzx",
            idc: "HF-ZB",
            ip: "27.129.13.127",
            memory: 32,
            mtype: "v",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102414637923240",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.35,
            建议值: "0.73 * 1.35/70 * 100=1.407857142857143",
            浮动比: 1.55,
            阈值: 70
          },
          "Filesystem space available": {
            增速: 0.03,
            建议值: "680.44 * 1.03/80 * 100=876.0665000000001",
            浮动比: 1.23,
            阈值: 80
          },
          内存使用率: {
            增速: 0.12,
            建议值: "84.54 * 1.12/80 * 100=118.35600000000002",
            浮动比: 1.32,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-credit-nginx-2@Redhat@pdata",
        集群组名: "CREDIT-NGINX-B",
        同城集群: {
          "hfa-credit-nginx-2@Redhat@pdata": 2
        },
        当前集群资源: {
          Total: 2,
          cpu: 80,
          disk: 243864,
          memory: 384,
          物理机: 2,
          虚拟机: 0
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "2640Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.36, 0.4, 0.41, 0.43, 0.44, 0.43, 0.43, 0.44, 0.48, 0.49, 0.49, 0.49,
              0.52, 0.55, 0.57, 0.57, 0.56, 0.59, 0.6, 0.61, 0.61, 0.59, 0.61, 0.64,
              0.67, 0.66, 0.68, 0.7, 0.68, 0.67
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              1471.86, 1522.25, 1564.6, 1556.97, 1536.38, 1500.7, 1464.4, 1433.67,
              1466.99, 1451.89, 1478.35, 1470.32, 1490.79, 1473.9, 1501.76, 1515.8,
              1564.01, 1541.27, 1559.59, 1562.57, 1540.51, 1499.19, 1549.87, 1575.97,
              1609.69, 1606.06, 1651.28, 1689.44, 1731.05, 1758.27
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              103.47, 103.74, 103.49, 103.91, 104.2, 104.38, 104.32, 104.75, 105.78,
              105.48, 106.16, 107.08, 106.86, 107.46, 108.52, 109.31, 110.13, 110.23,
              110.38, 110.59, 110.76, 111.02, 111.93, 111.72, 112.76, 112.73, 113.71,
              114.47, 114.92, 115.72
            ]
          ]
        },
        本地集群信息: [
          {
            component: "credit-nginx",
            cpu: 64,
            disk: 500,
            hostname: "hfa-credit-nginx-143-kzx",
            idc: "BJ-ZB",
            ip: "27.129.21.117",
            memory: 128,
            mtype: "p",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102966023921966",
            vip: null
          },
          {
            component: "credit-nginx",
            cpu: 16,
            disk: 243364,
            hostname: "hfa-credit-nginx-144-kzx",
            idc: "BJ-ZB",
            ip: "27.129.4.166",
            memory: 256,
            mtype: "p",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102655178904533",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.86,
            建议值: "0.7 * 1.86/70 * 100=1.8600000000000003",
            浮动比: 2.06,
            阈值: 70
          },
          "Filesystem space available": {
            增速: 0.19,
            建议值: "1758.27 * 1.19/80 * 100=2615.426625",
            浮动比: 1.39,
            阈值: 80
          },
          内存使用率: {
            增速: 0.12,
            建议值: "115.72 * 1.12/80 * 100=162.008",
            浮动比: 1.32,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-account-nginx-3@Redhat@pdata",
        集群组名: "ACCOUNT-NGINX-C",
        同城集群: {
          "hfa-account-nginx-3@Redhat@pdata": 3
        },
        当前集群资源: {
          Total: 3,
          cpu: 96,
          disk: 246412,
          memory: 695,
          物理机: 3,
          虚拟机: 0
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "1510Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.44, 0.44, 0.43, 0.42, 0.43, 0.44, 0.44, 0.44, 0.43, 0.42, 0.43, 0.46,
              0.45, 0.46, 0.49, 0.5, 0.5, 0.49, 0.49, 0.47, 0.5, 0.48, 0.47, 0.45,
              0.48, 0.45, 0.45, 0.46, 0.44, 0.45
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              1004.14, 974.61, 945.84, 920.57, 896.56, 904.66, 903.4, 922.26, 948.64,
              951.75, 966.91, 953.68, 928.68, 947.46, 929.21, 919.44, 897.16, 920.02,
              950.52, 938.82, 914.04, 886.1, 876.07, 905.29, 906.92, 890.48, 888.73,
              901.12, 926.98, 923.93
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              133.22, 134.04, 135.24, 134.98, 135.38, 136.02, 135.6, 136.22, 136.7,
              137.8, 138.68, 138.47, 138.1, 138.27, 139.37, 139.23, 139.82, 140.7,
              141.48, 142.23, 143.14, 144.32, 144.82, 144.41, 144.94, 144.7, 144.27,
              144, 144.41, 144.34
            ]
          ]
        },
        本地集群信息: [
          {
            component: "account-nginx",
            cpu: 64,
            disk: 243364,
            hostname: "hfa-account-nginx-145-kzx",
            idc: "BJ-ZB",
            ip: "27.129.1.1",
            memory: 128,
            mtype: "p",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102039708018302",
            vip: null
          },
          {
            component: "account-nginx",
            cpu: 16,
            disk: 500,
            hostname: "hfa-account-nginx-146-kzx",
            idc: "BJ-ZB",
            ip: "27.129.24.69",
            memory: 503,
            mtype: "p",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102525221854448",
            vip: null
          },
          {
            component: "account-nginx",
            cpu: 16,
            disk: 2548,
            hostname: "hfa-account-nginx-147-kzx",
            idc: "BJ-ZB",
            ip: "27.129.22.7",
            memory: 64,
            mtype: "p",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102257242441177",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.02,
            建议值: "0.5 * 1.02/70 * 100=0.7285714285714285",
            浮动比: 1.22,
            阈值: 70
          },
          "Filesystem space available": {
            增速: -0.08,
            建议值: "1004.14 * 0.92/80 * 100=1154.761",
            浮动比: 1.12,
            阈值: 80
          },
          内存使用率: {
            增速: 0.08,
            建议值: "144.94 * 1.08/80 * 100=195.669",
            浮动比: 1.28,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-loan-nginx-4@Redhat@pdata",
        集群组名: "LOAN-NGINX-D",
        同城集群: {
          "hfa-loan-nginx-4@Redhat@pdata": 3
        },
        当前集群资源: {
          Total: 3,
          cpu: 128,
          disk: 244364,
          memory: 352,
          物理机: 3,
          虚拟机: 0
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "1900Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.39, 0.42, 0.45, 0.48, 0.47, 0.46, 0.44, 0.46, 0.5, 0.52, 0.54, 0.52,
              0.54, 0.54, 0.56, 0.58, 0.55, 0.56, 0.59, 0.6, 0.6, 0.63, 0.62, 0.61,
              0.6, 0.57, 0.6, 0.58, 0.6, 0.61
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              1011.39, 1044.61, 1053.76, 1083.53, 1102.6, 1124.27, 1146.19, 1120.38,
              1123.9, 1112.34, 1122.77, 1098.78, 1106.63, 1095.54, 1127.68, 1107.87,
              1115.53, 1126.64, 1143.62, 1175.4, 1204.27, 1195.97, 1196.67, 1191.96,
              1202.98, 1211.7, 1245.22, 1268.22, 1265.63, 1248.57
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              71.18, 71.32, 71.11, 70.98, 70.91, 70.84, 70.72, 70.98, 71.13, 71.22,
              71.69, 71.72, 72.1, 72.42, 72.36, 72.2, 72.22, 72.47, 72.3, 72.89, 72.87,
              73.44, 73.22, 73.03, 73.63, 74.01, 74.17, 74.17, 74.87, 75.37
            ]
          ]
        },
        本地集群信息: [
          {
            component: "loan-nginx",
            cpu: 32,
            disk: 500,
            hostname: "hfa-loan-nginx-148-kzx",
            idc: "SH-ZB",
            ip: "27.129.14.118",
            memory: 32,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102898140668869",
            vip: null
          },
          {
            component: "loan-nginx",
            cpu: 48,
            disk: 243364,
            hostname: "hfa-loan-nginx-149-kzx",
            idc: "SH-ZB",
            ip: "27.129.12.73",
            memory: 256,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102587448865175",
            vip: null
          },
          {
            component: "loan-nginx",
            cpu: 48,
            disk: 500,
            hostname: "hfa-loan-nginx-150-kzx",
            idc: "SH-ZB",
            ip: "27.129.20.215",
            memory: 64,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102042846620082",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.56,
            建议值: "0.63 * 1.56/70 * 100=1.404",
            浮动比: 1.76,
            阈值: 70
          },
          "Filesystem space available": {
            增速: 0.23,
            建议值: "1268.22 * 1.23/80 * 100=1949.88825",
            浮动比: 1.43,
            阈值: 80
          },
          内存使用率: {
            增速: 0.06,
            建议值: "75.37 * 1.06/80 * 100=99.86525",
            浮动比: 1.26,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-risk-nginx-5@Redhat@pdata",
        集群组名: "RISK-NGINX-A",
        同城集群: {
          "hfa-risk-nginx-5@Redhat@pdata": 2
        },
        当前集群资源: {
          Total: 2,
          cpu: 112,
          disk: 5096,
          memory: 288,
          物理机: 1,
          虚拟机: 1
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "50Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.58, 0.59, 0.6, 0.61, 0.62, 0.63, 0.65, 0.66, 0.64, 0.65, 0.67, 0.67,
              0.67, 0.7, 0.71, 0.71, 0.73, 0.71, 0.69, 0.69, 0.72, 0.72, 0.69, 0.71,
              0.68, 0.69, 0.72, 0.75, 0.75, 0.74
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              30.25, 29.56, 29.39, 30.31, 30.43, 29.98, 29.06, 30.05, 29.8, 28.95,
              29.76, 30.14, 30.9, 31.85, 31.82, 31.14, 31.33, 32.25, 32.53, 33.06,
              32.99, 32.44, 33.26, 33.27, 33.64, 34.08, 33.67, 32.97, 32.24, 31.82
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              70.42, 70.9, 71.23, 71.54, 71.71, 72.17, 72.75, 73.14, 73.49, 73.74,
              73.54, 74.32, 74.43, 74.39, 75.19, 75.56, 75.5, 75.65, 76.26, 76.62,
              76.98, 77.07, 77.38, 78.05, 78.46, 79.08, 79.3, 79.7, 80.3, 80.31
            ]
          ]
        },
        本地集群信息: [
          {
            component: "risk-nginx",
            cpu: 64,
            disk: 2548,
            hostname: "hfa-risk-nginx-151-kzx",
            idc: "SH-ZB",
            ip: "27.129.30.240",
            memory: 256,
            mtype: "v",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102811230927705",
            vip: "27.129.3.135"
          },
          {
            component: "risk-nginx",
            cpu: 48,
            disk: 2548,
            hostname: "hfa-risk-nginx-152-kzx",
            idc: "SH-ZB",
            ip: "27.129.14.126",
            memory: 32,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102209673821926",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.28,
            建议值: "0.75 * 1.28/70 * 100=1.3714285714285714",
            浮动比: 1.48,
            阈值: 70
          },
          "Filesystem space available": {
            增速: 0.05,
            建议值: "34.08 * 1.05/80 * 100=44.730000000000004",
            浮动比: 1.25,
            阈值: 80
          },
          内存使用率: {
            增速: 0.14,
            建议值: "80.31 * 1.14/80 * 100=114.44175",
            浮动比: 1.34,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-fund-nginx-6@Redhat@pdata",
        集群组名: "FUND-NGINX-B",
        同城集群: {
          "hfa-fund-nginx-6@Redhat@pdata": 3
        },
        当前集群资源: {
          Total: 3,
          cpu: 80,
          disk: 487228,
          memory: 544,
          物理机: 2,
          虚拟机: 1
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "3160Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.31, 0.3, 0.32, 0.35, 0.34, 0.37, 0.41, 0.43, 0.44, 0.43, 0.45, 0.45,
              0.46, 0.48, 0.49, 0.51, 0.51, 0.49, 0.48, 0.48, 0.5, 0.49, 0.51, 0.53,
              0.51, 0.52, 0.53, 0.55, 0.58, 0.59
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              2015.73, 1987.42, 1939.61, 1949.65, 1909.75, 1892.57, 1951.46, 1960.93,
              2009.02, 1996.74, 1942.04, 1951.65, 1926.04, 1992.17, 2057.12, 2095.6,
              2107.28, 2060.13, 2009.03, 1959.14, 1911.07, 1868.35, 1864.54, 1905.81,
              1863.9, 1892.67, 1836.92, 1858.06, 1918.78, 1964.85
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              79.45, 79.37, 79.66, 80.24, 81.27, 81.75, 81.92, 82, 82.33, 82.55, 83.58,
              84.37, 84.6, 84.87, 84.76, 85.04, 84.91, 85.81, 86.79, 86.54, 86.99,
              87.93, 88.9, 88.95, 89.91, 90.72, 91.34, 91.45, 91.23, 91.27
            ]
          ]
        },
        本地集群信息: [
          {
            component: "fund-nginx",
            cpu: 16,
            disk: 243364,
            hostname: "hfa-fund-nginx-153-kzx",
            idc: "SH-ZB",
            ip: "27.129.14.100",
            memory: 32,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102083834886550",
            vip: null
          },
          {
            component: "fund-nginx",
            cpu: 16,
            disk: 500,
            hostname: "hfa-fund-nginx-154-kzx",
            idc: "SH-ZB",
            ip: "27.129.18.241",
            memory: 256,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102668429136276",
            vip: null
          },
          {
            component: "fund-nginx",
            cpu: 48,
            disk: 243364,
            hostname: "hfa-fund-nginx-155-kzx",
            idc: "SH-ZB",
            ip: "27.129.9.198",
            memory: 256,
            mtype: "v",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102475350052118",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.9,
            建议值: "0.59 * 1.9/70 * 100=1.6014285714285714",
            浮动比: 2.1,
            阈值: 70
          },
          "Filesystem space available": {
            增速: -0.03,
            建议值: "2107.28 * 0.97/80 * 100=2555.077",
            浮动比: 1.17,
            阈值: 80
          },
          内存使用率: {
            增速: 0.15,
            建议值: "91.45 * 1.15/80 * 100=131.45937499999997",
            浮动比: 1.35,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-channel-nginx-7@Redhat@pdata",
        集群组名: "CHANNEL-NGINX-C",
        同城集群: {
          "hfa-channel-nginx-7@Redhat@pdata": 3
        },
        当前集群资源: {
          Total: 3,
          cpu: 96,
          disk: 246412,
          memory: 384,
          物理机: 3,
          虚拟机: 0
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "1450Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.52, 0.54, 0.51, 0.52, 0.51, 0.54, 0.51, 0.52, 0.56, 0.55, 0.55, 0.56,
              0.54, 0.57, 0.56, 0.58, 0.59, 0.62, 0.65, 0.63, 0.63, 0.64, 0.66, 0.65,
              0.67, 0.68, 0.7, 0.71, 0.7, 0.7
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              965.69, 937.19, 949.66, 921.15, 934.28, 928, 902.22, 934.76, 907.53,
              909.44, 892.12, 864.65, 896.52, 923.92, 938.8, 944.04, 941.53, 940.85,
              939.75, 947.62, 919, 900.97, 902.17, 895.85, 874.34, 858.51, 854.28,
              856.54, 839.45, 841.68
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              55.24, 55.93, 56.36, 56.36, 56.96, 56.87, 56.8, 57.11, 57.79, 58.32,
              58.92, 59.06, 59.6, 59.54, 59.33, 59.13, 58.91, 59.46, 59.36, 59.66,
              59.59, 59.35, 59.14, 59.63, 60.22, 60.19, 60.85, 61.39, 61.18, 61.73
            ]
          ]
        },
        本地集群信息: [
          {
            component: "channel-nginx",
            cpu: 32,
            disk: 243364,
            hostname: "hfa-channel-nginx-156-kzx",
            idc: "HF-ZB",
            ip: "27.129.21.189",
            memory: 64,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102045371055603",
            vip: null
          },
          {
            component: "channel-nginx",
            cpu: 48,
            disk: 2548,
            hostname: "hfa-channel-nginx-157-kzx",
            idc: "HF-ZB",
            ip: "27.129.28.46",
            memory: 64,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102466552019119",
            vip: null
          },
          {
            component: "channel-nginx",
            cpu: 16,
            disk: 500,
            hostname: "hfa-channel-nginx-158-kzx",
            idc: "HF-ZB",
            ip: "27.129.18.134",
            memory: 256,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102912289649248",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.35,
            建议值: "0.71 * 1.35/70 * 100=1.3692857142857144",
            浮动比: 1.55,
            阈值: 70
          },
          "Filesystem space available": {
            增速: -0.13,
            建议值: "965.69 * 0.87/80 * 100=1050.187875",
            浮动比: 1.07,
            阈值: 80
          },
          内存使用率: {
            增速: 0.12,
            建议值: "61.73 * 1.12/80 * 100=86.422",
            浮动比: 1.32,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-settle-nginx-8@Redhat@pdata",
        集群组名: "SETTLE-NGINX-D",
        同城集群: {
          "hfa-settle-nginx-8@Redhat@pdata": 3
        },
        当前集群资源: {
          Total: 3,
          cpu: 48,
          disk: 589128,
          memory: 1038,
          物理机: 3,
          虚拟机: 0
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "4230Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.37, 0.41, 0.43, 0.46, 0.48, 0.5, 0.49, 0.49, 0.52, 0.5, 0.51, 0.49,
              0.49, 0.5, 0.49, 0.5, 0.49, 0.5, 0.5, 0.51, 0.51, 0.49, 0.5, 0.5, 0.51,
              0.51, 0.49, 0.49, 0.48, 0.49
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              2362.13, 2291.68, 2335.18, 2302.02, 2354.3, 2289.53, 2328.94, 2362.28,
              2425.57, 2417.36, 2422.38, 2443.08, 2502.86, 2571.44, 2612.42, 2659.19,
              2646.94, 2652.43, 2691.65, 2623.63, 2573.87, 2612.7, 2661.55, 2688.41,
              2724.03, 2758.06, 2766.75, 2768.06, 2751.26, 2823.12
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              211.67, 211.4, 212.57, 213.21, 215.26, 215.55, 215.19, 216.81, 216.34,
              216.17, 218.1, 217.9, 218.35, 220.12, 221.46, 220.93, 222.52, 222.03,
              221.64, 222.65, 223.88, 224.23, 224.73, 224.57, 226.65, 226.42, 227.94,
              229.16, 230.85, 231.17
            ]
          ]
        },
        本地集群信息: [
          {
            component: "settle-nginx",
            cpu: 16,
            disk: 243364,
            hostname: "hfa-settle-nginx-159-kzx",
            idc: "HF-ZB",
            ip: "27.129.30.62",
            memory: 503,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102777472972869",
            vip: null
          },
          {
            component: "settle-nginx",
            cpu: 16,
            disk: 102400,
            hostname: "hfa-settle-nginx-160-kzx",
            idc: "HF-ZB",
            ip: "27.129.28.136",
            memory: 503,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102433099985122",
            vip: null
          },
          {
            component: "settle-nginx",
            cpu: 16,
            disk: 243364,
            hostname: "hfa-settle-nginx-161-kzx",
            idc: "HF-ZB",
            ip: "27.129.26.182",
            memory: 32,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102375359058380",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.32,
            建议值: "0.52 * 1.32/70 * 100=0.9805714285714285",
            浮动比: 1.52,
            阈值: 70
          },
          "Filesystem space available": {
            增速: 0.2,
            建议值: "2823.12 * 1.2/80 * 100=4234.679999999999",
            浮动比: 1.4,
            阈值: 80
          },
          内存使用率: {
            增速: 0.09,
            建议值: "231.17 * 1.09/80 * 100=314.96912499999996",
            浮动比: 1.29,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-pay-nginx-9@Redhat@pdata",
        集群组名: "PAY-NGINX-A",
        同城集群: {
          "hfa-pay-nginx-9@Redhat@pdata": 3
        },
        当前集群资源: {
          Total: 3,
          cpu: 112,
          disk: 346264,
          memory: 416,
          物理机: 3,
          虚拟机: 0
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "2240Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.4, 0.38, 0.37, 0.35, 0.35, 0.34, 0.33, 0.35, 0.38, 0.4, 0.42, 0.4,
              0.41, 0.44, 0.44, 0.44, 0.42, 0.44, 0.45, 0.46, 0.46, 0.48, 0.51, 0.54,
              0.57, 0.59, 0.6, 0.61, 0.61, 0.62
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              1392.92, 1381.75, 1414.01, 1407.72, 1457.08, 1416.11, 1444.81, 1435.81,
              1454.61, 1420.16, 1436.87, 1431.3, 1413.62, 1392.83, 1367.29, 1396.2,
              1380.4, 1390.75, 1437.5, 1427.28, 1473.62, 1464.33, 1458.91, 1479.06,
              1458.23, 1492.2, 1490.77, 1459.48, 1432.88, 1403.4
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              71.06, 71.07, 71.41, 71.87, 72.22, 72.4, 72.44, 73.12, 73.26, 73.98,
              74.58, 75.19, 75.7, 75.8, 75.52, 75.27, 75.19, 75.22, 75.26, 75.76,
              75.85, 75.72, 76.27, 76.66, 76.91, 76.91, 77.04, 77.78, 77.81, 78.21
            ]
          ]
        },
        本地集群信息: [
          {
            component: "pay-nginx",
            cpu: 32,
            disk: 102400,
            hostname: "hfa-pay-nginx-162-kzx",
            idc: "BJ-ZB",
            ip: "27.129.23.207",
            memory: 128,
            mtype: "p",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102219968706369",
            vip: null
          },
          {
            component: "pay-nginx",
            cpu: 16,
            disk: 243364,
            hostname: "hfa-pay-nginx-163-kzx",
            idc: "BJ-ZB",
            ip: "27.129.18.186",
            memory: 32,
            mtype: "p",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102820384979248",
            vip: null
          },
          {
            component: "pay-nginx",
            cpu: 64,
            disk: 500,
            hostname: "hfa-pay-nginx-164-kzx",
            idc: "BJ-ZB",
            ip: "27.129.9.237",
            memory: 256,
            mtype: "p",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102762434840202",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.55,
            建议值: "0.62 * 1.55/70 * 100=1.3728571428571428",
            浮动比: 1.75,
            阈值: 70
          },
          "Filesystem space available": {
            增速: 0.01,
            建议值: "1492.2 * 1.01/80 * 100=1883.9025000000001",
            浮动比: 1.21,
            阈值: 80
          },
          内存使用率: {
            增速: 0.1,
            建议值: "78.21 * 1.1/80 * 100=107.53875000000001",
            浮动比: 1.3,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-credit-nginx-10@Redhat@pdata",
        集群组名: "CREDIT-NGINX-B",
        同城集群: {
          "hfa-credit-nginx-10@Redhat@pdata": 2
        },
        当前集群资源: {
          Total: 2,
          cpu: 96,
          disk: 245912,
          memory: 288,
          物理机: 2,
          虚拟机: 0
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "2650Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.37, 0.35, 0.33, 0.32, 0.3, 0.29, 0.31, 0.33, 0.33, 0.33, 0.31, 0.34,
              0.34, 0.32, 0.34, 0.32, 0.34, 0.34, 0.33, 0.35, 0.35, 0.32, 0.34, 0.37,
              0.35, 0.36, 0.35, 0.36, 0.36, 0.38
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              1517.19, 1516.28, 1488.5, 1542.12, 1559.81, 1561.33, 1548.16, 1549.42,
              1585.99, 1606.16, 1625.97, 1647.88, 1669.24, 1635.37, 1616.69, 1584.61,
              1621.82, 1672.64, 1701.54, 1751.02, 1741, 1740.61, 1728.59, 1686.49,
              1734.32, 1766.85, 1729, 1753.31, 1726.06, 1741.06
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              74.16, 73.89, 74.12, 74.84, 75.64, 75.44, 75.35, 75.22, 75.09, 74.96,
              74.99, 75.82, 76.33, 76.09, 76, 76.51, 76.96, 77.7, 78.3, 78.03, 78.68,
              79.54, 79.73, 80.33, 80.86, 81.67, 82.14, 81.99, 82.04, 82.08
            ]
          ]
        },
        本地集群信息: [
          {
            component: "credit-nginx",
            cpu: 32,
            disk: 243364,
            hostname: "hfa-credit-nginx-165-kzx",
            idc: "BJ-ZB",
            ip: "27.129.10.28",
            memory: 32,
            mtype: "p",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102307527542114",
            vip: null
          },
          {
            component: "credit-nginx",
            cpu: 64,
            disk: 2548,
            hostname: "hfa-credit-nginx-166-kzx",
            idc: "BJ-ZB",
            ip: "27.129.25.41",
            memory: 256,
            mtype: "p",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102370927691459",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.03,
            建议值: "0.38 * 1.03/70 * 100=0.5591428571428572",
            浮动比: 1.23,
            阈值: 70
          },
          "Filesystem space available": {
            增速: 0.15,
            建议值: "1766.85 * 1.15/80 * 100=2539.8468749999997",
            浮动比: 1.35,
            阈值: 80
          },
          内存使用率: {
            增速: 0.11,
            建议值: "82.14 * 1.11/80 * 100=113.96925000000002",
            浮动比: 1.31,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-account-nginx-11@Redhat@pdata",
        集群组名: "ACCOUNT-NGINX-C",
        同城集群: {
          "hfa-account-nginx-11@Redhat@pdata": 3
        },
        当前集群资源: {
          Total: 3,
          cpu: 144,
          disk: 370043,
          memory: 416,
          物理机: 3,
          虚拟机: 0
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "2320Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.29, 0.28, 0.32, 0.31, 0.29, 0.27, 0.28, 0.3, 0.29, 0.28, 0.25, 0.28,
              0.31, 0.31, 0.29, 0.29, 0.29, 0.26, 0.29, 0.27, 0.27, 0.27, 0.27, 0.25,
              0.25, 0.27, 0.29, 0.31, 0.34, 0.33
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              1470.22, 1429.27, 1451.55, 1485.05, 1496.32, 1466, 1432.92, 1418.92,
              1445.88, 1405.54, 1405.28, 1448.32, 1417.03, 1457.4, 1474.13, 1431.43,
              1458.73, 1506.94, 1518.07, 1539.75, 1531.92, 1491.77, 1540.92, 1544.77,
              1535.86, 1502.37, 1483.26, 1505.63, 1515.65, 1527.03
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              77.13, 77.47, 78.24, 78.55, 79.31, 79.36, 80.16, 80.8, 81.59, 81.42,
              81.43, 81.7, 81.84, 81.99, 82.27, 82.77, 82.8, 82.66, 83.29, 83.37,
              84.17, 84.58, 84.47, 84.98, 85.49, 85.53, 86.29, 86.61, 86.65, 87.42
            ]
          ]
        },
        本地集群信息: [
          {
            component: "account-nginx",
            cpu: 16,
            disk: 24279,
            hostname: "hfa-account-nginx-167-kzx",
            idc: "BJ-ZB",
            ip: "27.129.9.16",
            memory: 256,
            mtype: "p",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102237142354249",
            vip: null
          },
          {
            component: "account-nginx",
            cpu: 64,
            disk: 243364,
            hostname: "hfa-account-nginx-168-kzx",
            idc: "BJ-ZB",
            ip: "27.129.4.163",
            memory: 32,
            mtype: "p",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102361685156822",
            vip: null
          },
          {
            component: "account-nginx",
            cpu: 64,
            disk: 102400,
            hostname: "hfa-account-nginx-169-kzx",
            idc: "BJ-ZB",
            ip: "27.129.5.181",
            memory: 128,
            mtype: "p",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102835453748703",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.14,
            建议值: "0.34 * 1.14/70 * 100=0.5537142857142857",
            浮动比: 1.34,
            阈值: 70
          },
          "Filesystem space available": {
            增速: 0.04,
            建议值: "1544.77 * 1.04/80 * 100=2008.2009999999998",
            浮动比: 1.24,
            阈值: 80
          },
          内存使用率: {
            增速: 0.13,
            建议值: "87.42 * 1.13/80 * 100=123.48074999999999",
            浮动比: 1.33,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-loan-nginx-12@Redhat@pdata",
        集群组名: "LOAN-NGINX-D",
        同城集群: {
          "hfa-loan-nginx-12@Redhat@pdata": 3
        },
        当前集群资源: {
          Total: 3,
          cpu: 144,
          disk: 127179,
          memory: 160,
          物理机: 2,
          虚拟机: 1
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "920Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.41, 0.4, 0.38, 0.39, 0.36, 0.37, 0.38, 0.38, 0.36, 0.35, 0.36, 0.35,
              0.34, 0.36, 0.39, 0.43, 0.41, 0.41, 0.43, 0.41, 0.41, 0.44, 0.45, 0.47,
              0.51, 0.53, 0.54, 0.53, 0.56, 0.59
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              501.54, 491.12, 487, 500.11, 508.62, 514.94, 527.15, 540.18, 540.97,
              541.15, 545.74, 538.27, 539.44, 554.8, 566.46, 565.98, 554.19, 548.41,
              546.98, 561.94, 575.8, 569.65, 584.2, 600.26, 612.62, 597.94, 599.74,
              595.74, 609.96, 597.45
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              22.52, 22.65, 22.9, 23.04, 23.13, 23.25, 23.26, 23.4, 23.69, 23.97,
              24.22, 24.2, 24.38, 24.55, 24.81, 24.82, 24.91, 25.03, 25.17, 25.28,
              25.49, 25.73, 25.65, 25.59, 25.81, 26.04, 26.17, 26.29, 26.42, 26.39
            ]
          ]
        },
        本地集群信息: [
          {
            component: "loan-nginx",
            cpu: 64,
            disk: 102400,
            hostname: "hfa-loan-nginx-170-kzx",
            idc: "BJ-ZB",
            ip: "27.129.1.92",
            memory: 32,
            mtype: "v",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102717704176902",
            vip: "27.129.5.133"
          },
          {
            component: "loan-nginx",
            cpu: 16,
            disk: 500,
            hostname: "hfa-loan-nginx-171-kzx",
            idc: "BJ-ZB",
            ip: "27.129.15.223",
            memory: 64,
            mtype: "p",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102285483241081",
            vip: null
          },
          {
            component: "loan-nginx",
            cpu: 64,
            disk: 24279,
            hostname: "hfa-loan-nginx-172-kzx",
            idc: "BJ-ZB",
            ip: "27.129.17.138",
            memory: 64,
            mtype: "p",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102084078699350",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.44,
            建议值: "0.59 * 1.44/70 * 100=1.2137142857142855",
            浮动比: 1.64,
            阈值: 70
          },
          "Filesystem space available": {
            增速: 0.19,
            建议值: "612.62 * 1.19/80 * 100=911.27225",
            浮动比: 1.39,
            阈值: 80
          },
          内存使用率: {
            增速: 0.17,
            建议值: "26.42 * 1.17/80 * 100=38.63925",
            浮动比: 1.37,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-risk-nginx-13@Redhat@pdata",
        集群组名: "RISK-NGINX-A",
        同城集群: {
          "hfa-risk-nginx-13@Redhat@pdata": 3
        },
        当前集群资源: {
          Total: 3,
          cpu: 144,
          disk: 150958,
          memory: 416,
          物理机: 3,
          虚拟机: 0
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "1170Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.42, 0.42, 0.42, 0.42, 0.44, 0.46, 0.44, 0.45, 0.45, 0.44, 0.43, 0.42,
              0.4, 0.43, 0.46, 0.45, 0.49, 0.48, 0.49, 0.47, 0.47, 0.51, 0.54, 0.55,
              0.54, 0.53, 0.52, 0.52, 0.53, 0.56
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              605.03, 613.36, 611.19, 629.05, 639.37, 626.11, 639.8, 655.04, 675.55,
              657.51, 644.74, 643.91, 654.21, 660.81, 678.29, 695.96, 704.47, 703.12,
              712.68, 716.35, 717.88, 731.38, 727.59, 738.86, 743.96, 754.44, 745.13,
              760.27, 777.21, 766.71
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              59.4, 60.13, 60.55, 60.32, 60.25, 60.04, 60.28, 60.94, 61.43, 61.29,
              61.86, 61.96, 62.28, 62.24, 62.95, 62.77, 63.43, 64.25, 64.08, 63.89,
              64.57, 64.48, 64.49, 64.24, 64.71, 65.16, 65.38, 65.47, 65.87, 65.78
            ]
          ]
        },
        本地集群信息: [
          {
            component: "risk-nginx",
            cpu: 64,
            disk: 102400,
            hostname: "hfa-risk-nginx-173-kzx",
            idc: "SH-ZB",
            ip: "27.129.24.206",
            memory: 128,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102023155480623",
            vip: null
          },
          {
            component: "risk-nginx",
            cpu: 32,
            disk: 24279,
            hostname: "hfa-risk-nginx-174-kzx",
            idc: "SH-ZB",
            ip: "27.129.17.5",
            memory: 256,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102471107006072",
            vip: null
          },
          {
            component: "risk-nginx",
            cpu: 48,
            disk: 24279,
            hostname: "hfa-risk-nginx-175-kzx",
            idc: "SH-ZB",
            ip: "27.129.12.127",
            memory: 32,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102734642803668",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.33,
            建议值: "0.56 * 1.33/70 * 100=1.0640000000000003",
            浮动比: 1.53,
            阈值: 70
          },
          "Filesystem space available": {
            增速: 0.27,
            建议值: "777.21 * 1.27/80 * 100=1233.8208750000001",
            浮动比: 1.47,
            阈值: 80
          },
          内存使用率: {
            增速: 0.11,
            建议值: "65.87 * 1.11/80 * 100=91.39462500000002",
            浮动比: 1.31,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-fund-nginx-14@Redhat@pdata",
        集群组名: "FUND-NGINX-B",
        同城集群: {
          "hfa-fund-nginx-14@Redhat@pdata": 3
        },
        当前集群资源: {
          Total: 3,
          cpu: 128,
          disk: 105448,
          memory: 192,
          物理机: 3,
          虚拟机: 0
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "640Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.44, 0.45, 0.47, 0.48, 0.46, 0.44, 0.43, 0.42, 0.45, 0.43, 0.45, 0.45,
              0.47, 0.45, 0.44, 0.45, 0.45, 0.45, 0.45, 0.47, 0.5, 0.53, 0.53, 0.53,
              0.55, 0.53, 0.51, 0.54, 0.54, 0.56
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              411.55, 409.51, 418.16, 406.99, 408.58, 403.36, 401.87, 403.69, 419.1,
              421.36, 409.1, 397.78, 395.2, 399.65, 392.06, 386.67, 400.35, 398.63,
              405.14, 392.5, 392.85, 391.79, 397.14, 406.91, 420.5, 424.07, 428.84,
              418.82, 424.19, 422.75
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              28.36, 28.41, 28.44, 28.8, 28.71, 29.03, 29.2, 29.48, 29.37, 29.74,
              30.01, 30.27, 30.58, 30.53, 30.77, 31.02, 31.33, 31.48, 31.86, 32.06,
              32.29, 32.39, 32.55, 32.57, 32.57, 32.5, 32.71, 32.79, 33.06, 33.03
            ]
          ]
        },
        本地集群信息: [
          {
            component: "fund-nginx",
            cpu: 32,
            disk: 102400,
            hostname: "hfa-fund-nginx-176-kzx",
            idc: "SH-ZB",
            ip: "27.129.4.150",
            memory: 32,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102768703818321",
            vip: null
          },
          {
            component: "fund-nginx",
            cpu: 64,
            disk: 2548,
            hostname: "hfa-fund-nginx-177-kzx",
            idc: "SH-ZB",
            ip: "27.129.9.23",
            memory: 128,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102525688439607",
            vip: null
          },
          {
            component: "fund-nginx",
            cpu: 32,
            disk: 500,
            hostname: "hfa-fund-nginx-178-kzx",
            idc: "SH-ZB",
            ip: "27.129.28.30",
            memory: 32,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102252266496419",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.27,
            建议值: "0.56 * 1.27/70 * 100=1.016",
            浮动比: 1.47,
            阈值: 70
          },
          "Filesystem space available": {
            增速: 0.03,
            建议值: "428.84 * 1.03/80 * 100=552.1315",
            浮动比: 1.23,
            阈值: 80
          },
          内存使用率: {
            增速: 0.16,
            建议值: "33.06 * 1.16/80 * 100=47.937",
            浮动比: 1.36,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-channel-nginx-15@Redhat@pdata",
        集群组名: "CHANNEL-NGINX-C",
        同城集群: {
          "hfa-channel-nginx-15@Redhat@pdata": 3
        },
        当前集群资源: {
          Total: 3,
          cpu: 128,
          disk: 370043,
          memory: 416,
          物理机: 3,
          虚拟机: 0
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "2720Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.44, 0.47, 0.48, 0.49, 0.48, 0.47, 0.45, 0.45, 0.47, 0.5, 0.51, 0.48,
              0.46, 0.45, 0.46, 0.49, 0.49, 0.49, 0.47, 0.5, 0.53, 0.53, 0.55, 0.54,
              0.51, 0.49, 0.51, 0.54, 0.52, 0.54
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              1505, 1554.39, 1591.36, 1600.97, 1589.1, 1553.72, 1595.17, 1615.15,
              1576.26, 1606.72, 1597.42, 1640.81, 1611.37, 1570.17, 1597.93, 1632.39,
              1679.95, 1636.97, 1671.21, 1701.2, 1709.77, 1753.1, 1752.03, 1801.56,
              1788.75, 1764.54, 1814.97, 1784.56, 1804.18, 1781.48
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              73.84, 73.92, 73.91, 74.55, 74.44, 75.1, 75.84, 75.95, 75.8, 75.8, 75.64,
              76.03, 76.67, 76.52, 77.2, 77.73, 77.86, 78.33, 79.16, 78.96, 78.91,
              79.15, 79.93, 80.66, 81.42, 81.69, 82.1, 82.16, 82.57, 82.42
            ]
          ]
        },
        本地集群信息: [
          {
            component: "channel-nginx",
            cpu: 64,
            disk: 243364,
            hostname: "hfa-channel-nginx-179-kzx",
            idc: "HF-ZB",
            ip: "27.129.23.189",
            memory: 256,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102319697380065",
            vip: null
          },
          {
            component: "channel-nginx",
            cpu: 16,
            disk: 24279,
            hostname: "hfa-channel-nginx-180-kzx",
            idc: "HF-ZB",
            ip: "27.129.29.53",
            memory: 128,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102639057397842",
            vip: null
          },
          {
            component: "channel-nginx",
            cpu: 48,
            disk: 102400,
            hostname: "hfa-channel-nginx-181-kzx",
            idc: "HF-ZB",
            ip: "27.129.30.196",
            memory: 32,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102222991642076",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.23,
            建议值: "0.55 * 1.23/70 * 100=0.9664285714285715",
            浮动比: 1.43,
            阈值: 70
          },
          "Filesystem space available": {
            增速: 0.18,
            建议值: "1814.97 * 1.18/80 * 100=2677.08075",
            浮动比: 1.38,
            阈值: 80
          },
          内存使用率: {
            增速: 0.12,
            建议值: "82.57 * 1.12/80 * 100=115.598",
            浮动比: 1.32,
            阈值: 80
          }
        }
      }
    ],
    REDIS: [
      {
        参照集群: "hfa-pay-redis-1@Redhat@pdata",
        集群组名: "PAY-REDIS-A",
        同城集群: {
          "hfa-pay-redis-1@Redhat@pdata": 4
        },
        当前集群资源: {
          Total: 4,
          cpu: 128,
          disk: 73337,
          memory: 1079,
          物理机: 4,
          虚拟机: 0
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "360Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.53, 0.51, 0.54, 0.53, 0.51, 0.53, 0.51, 0.49, 0.51, 0.49, 0.48, 0.46,
              0.45, 0.47, 0.49, 0.47, 0.48, 0.46, 0.49, 0.5, 0.52, 0.5, 0.53, 0.57,
              0.58, 0.59, 0.6, 0.59, 0.58, 0.58
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              221.2, 215.73, 220.83, 220.53, 225.56, 222.92, 217.84, 225.39, 227.39,
              226.07, 230.96, 238.7, 232.16, 230.04, 226.96, 233.02, 227.05, 234.49,
              229.89, 225.02, 231.54, 226.19, 221.58, 229.15, 237.07, 230.59, 234.72,
              240.46, 238.69, 235.97
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              121.59, 121.24, 120.84, 121.63, 122.67, 124.02, 125.23, 126.34, 126.07,
              126.45, 126.66, 128.03, 128.99, 129.92, 130.69, 132.2, 133.26, 133.53,
              135.07, 136.08, 137.4, 137.98, 138.52, 138.51, 138.73, 139.51, 139.06,
              140.52, 141.25, 141.92
            ]
          ]
        },
        本地集群信息: [
          {
            component: "pay-redis",
            cpu: 48,
            disk: 24279,
            hostname: "hfa-pay-redis-182-kzx",
            idc: "HF-ZB",
            ip: "27.129.16.161",
            memory: 256,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102623557329177",
            vip: null
          },
          {
            component: "pay-redis",
            cpu: 32,
            disk: 24279,
            hostname: "hfa-pay-redis-183-kzx",
            idc: "HF-ZB",
            ip: "27.129.28.82",
            memory: 64,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102281069397926",
            vip: null
          },
          {
            component: "pay-redis",
            cpu: 32,
            disk: 500,
            hostname: "hfa-pay-redis-184-kzx",
            idc: "HF-ZB",
            ip: "27.129.12.12",
            memory: 503,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102455193907022",
            vip: null
          },
          {
            component: "pay-redis",
            cpu: 16,
            disk: 24279,
            hostname: "hfa-pay-redis-185-kzx",
            idc: "HF-ZB",
            ip: "27.129.20.100",
            memory: 256,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102788085579872",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.09,
            建议值: "0.6 * 1.09/70 * 100=0.9342857142857144",
            浮动比: 1.29,
            阈值: 70
          },
          "Filesystem space available": {
            增速: 0.07,
            建议值: "240.46 * 1.07/80 * 100=321.61525000000006",
            浮动比: 1.27,
            阈值: 80
          },
          内存使用率: {
            增速: 0.17,
            建议值: "141.92 * 1.17/80 * 100=207.558",
            浮动比: 1.37,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-credit-redis-2@Redhat@pdata",
        集群组名: "CREDIT-REDIS-B",
        同城集群: {
          "hfa-credit-redis-2@Redhat@pdata": 4
        },
        当前集群资源: {
          Total: 4,
          cpu: 176,
          disk: 29875,
          memory: 1262,
          物理机: 3,
          虚拟机: 1
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "170Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.35, 0.34, 0.37, 0.38, 0.37, 0.36, 0.35, 0.36, 0.39, 0.38, 0.38, 0.39,
              0.41, 0.39, 0.41, 0.42, 0.44, 0.47, 0.47, 0.48, 0.47, 0.46, 0.49, 0.49,
              0.48, 0.48, 0.51, 0.54, 0.53, 0.52
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              91.25, 92.72, 95.92, 96.27, 98.25, 97.44, 97.74, 100.34, 102.78, 102.12,
              103.07, 103.2, 100.67, 103.12, 105.7, 105.46, 106.26, 107.75, 110.65,
              109.59, 112.74, 112.39, 114.52, 112.57, 110.43, 112.17, 114.04, 112.03,
              111.64, 112.56
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              164.42, 166.23, 166.25, 167.69, 167.24, 167.6, 168.46, 169.85, 170.45,
              172.2, 174.04, 174.67, 176.51, 176.63, 178.41, 178.37, 179.28, 178.65,
              180.25, 180.26, 180.31, 180.23, 181.25, 181.92, 183.8, 184.03, 185.4,
              186.87, 188.65, 190.16
            ]
          ]
        },
        本地集群信息: [
          {
            component: "credit-redis",
            cpu: 48,
            disk: 2548,
            hostname: "hfa-credit-redis-186-kzx",
            idc: "HF-ZB",
            ip: "27.129.5.28",
            memory: 128,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102940641403198",
            vip: null
          },
          {
            component: "credit-redis",
            cpu: 48,
            disk: 500,
            hostname: "hfa-credit-redis-187-kzx",
            idc: "HF-ZB",
            ip: "27.129.27.244",
            memory: 128,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102554627299308",
            vip: null
          },
          {
            component: "credit-redis",
            cpu: 16,
            disk: 24279,
            hostname: "hfa-credit-redis-188-kzx",
            idc: "HF-ZB",
            ip: "27.129.15.62",
            memory: 503,
            mtype: "v",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102706815242767",
            vip: "27.129.23.87"
          },
          {
            component: "credit-redis",
            cpu: 64,
            disk: 2548,
            hostname: "hfa-credit-redis-189-kzx",
            idc: "HF-ZB",
            ip: "27.129.22.97",
            memory: 503,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102854301840066",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.49,
            建议值: "0.54 * 1.49/70 * 100=1.1494285714285715",
            浮动比: 1.69,
            阈值: 70
          },
          "Filesystem space available": {
            增速: 0.23,
            建议值: "114.52 * 1.23/80 * 100=176.0745",
            浮动比: 1.43,
            阈值: 80
          },
          内存使用率: {
            增速: 0.16,
            建议值: "190.16 * 1.16/80 * 100=275.73199999999997",
            浮动比: 1.36,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-account-redis-3@Redhat@pdata",
        集群组名: "ACCOUNT-REDIS-C",
        同城集群: {
          "hfa-account-redis-3@Redhat@pdata": 3
        },
        当前集群资源: {
          Total: 3,
          cpu: 96,
          disk: 448164,
          memory: 160,
          物理机: 3,
          虚拟机: 0
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "3540Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.29, 0.32, 0.3, 0.32, 0.3, 0.32, 0.33, 0.35, 0.38, 0.36, 0.39, 0.41,
              0.44, 0.46, 0.46, 0.47, 0.48, 0.48, 0.46, 0.49, 0.51, 0.48, 0.51, 0.51,
              0.51, 0.51, 0.51, 0.54, 0.54, 0.55
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              1855.83, 1892.02, 1842.73, 1897.31, 1941.89, 1946.76, 1937.73, 1906.4,
              1880.57, 1919.56, 1968.51, 2026.06, 2074.71, 2080.77, 2036.66, 2066.75,
              2126.45, 2188.52, 2237.47, 2200.69, 2216.32, 2174.92, 2179.71, 2165.21,
              2182.21, 2234.51, 2212.01, 2245.97, 2306.56, 2362.41
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              23.6, 23.86, 24.03, 24.19, 24.3, 24.3, 24.58, 24.85, 24.77, 24.83, 24.87,
              24.92, 24.85, 25.01, 25.07, 25.01, 25.25, 25.42, 25.5, 25.82, 26.08,
              26.09, 26.14, 26.22, 26.53, 26.65, 26.65, 26.73, 26.86, 27.08
            ]
          ]
        },
        本地集群信息: [
          {
            component: "account-redis",
            cpu: 16,
            disk: 243364,
            hostname: "hfa-account-redis-190-kzx",
            idc: "HF-ZB",
            ip: "27.129.6.140",
            memory: 64,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102558038473129",
            vip: null
          },
          {
            component: "account-redis",
            cpu: 64,
            disk: 102400,
            hostname: "hfa-account-redis-191-kzx",
            idc: "HF-ZB",
            ip: "27.129.18.211",
            memory: 32,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102309743046760",
            vip: null
          },
          {
            component: "account-redis",
            cpu: 16,
            disk: 102400,
            hostname: "hfa-account-redis-192-kzx",
            idc: "HF-ZB",
            ip: "27.129.8.92",
            memory: 64,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102263867497444",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.9,
            建议值: "0.55 * 1.9/70 * 100=1.4928571428571429",
            浮动比: 2.1,
            阈值: 70
          },
          "Filesystem space available": {
            增速: 0.27,
            建议值: "2362.41 * 1.27/80 * 100=3750.325875",
            浮动比: 1.47,
            阈值: 80
          },
          内存使用率: {
            增速: 0.15,
            建议值: "27.08 * 1.15/80 * 100=38.927499999999995",
            浮动比: 1.35,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-loan-redis-4@Redhat@pdata",
        集群组名: "LOAN-REDIS-D",
        同城集群: {
          "hfa-loan-redis-4@Redhat@pdata": 3
        },
        当前集群资源: {
          Total: 3,
          cpu: 128,
          disk: 27327,
          memory: 352,
          物理机: 3,
          虚拟机: 0
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "190Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.38, 0.39, 0.39, 0.39, 0.4, 0.39, 0.42, 0.4, 0.43, 0.4, 0.42, 0.45,
              0.47, 0.49, 0.5, 0.52, 0.52, 0.54, 0.56, 0.54, 0.54, 0.57, 0.55, 0.55,
              0.56, 0.58, 0.58, 0.59, 0.61, 0.63
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              106.19, 104.91, 103.67, 106.84, 107.49, 105.58, 109.34, 106.85, 110.27,
              109.59, 106.58, 108.79, 109.97, 108.69, 106.44, 109.85, 112.68, 111.4,
              108.92, 112.38, 115.49, 118.83, 122.63, 119.38, 117.79, 119.31, 120.39,
              123.51, 120.41, 121.71
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              58.02, 57.86, 58.36, 58.87, 59.56, 59.38, 59.43, 60.1, 60.54, 60.35,
              60.74, 60.66, 60.77, 61.24, 61.54, 61.48, 61.6, 61.69, 61.83, 62.15,
              62.08, 62.56, 62.62, 62.74, 62.95, 63.37, 63.59, 63.81, 63.74, 64.05
            ]
          ]
        },
        本地集群信息: [
          {
            component: "loan-redis",
            cpu: 48,
            disk: 500,
            hostname: "hfa-loan-redis-193-kzx",
            idc: "SH-ZB",
            ip: "27.129.4.173",
            memory: 256,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102267566680908",
            vip: null
          },
          {
            component: "loan-redis",
            cpu: 48,
            disk: 24279,
            hostname: "hfa-loan-redis-194-kzx",
            idc: "SH-ZB",
            ip: "27.129.21.73",
            memory: 64,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102961307525634",
            vip: null
          },
          {
            component: "loan-redis",
            cpu: 32,
            disk: 2548,
            hostname: "hfa-loan-redis-195-kzx",
            idc: "SH-ZB",
            ip: "27.129.11.160",
            memory: 32,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102908501625061",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.66,
            建议值: "0.63 * 1.66/70 * 100=1.4940000000000002",
            浮动比: 1.86,
            阈值: 70
          },
          "Filesystem space available": {
            增速: 0.15,
            建议值: "123.51 * 1.15/80 * 100=177.545625",
            浮动比: 1.35,
            阈值: 80
          },
          内存使用率: {
            增速: 0.1,
            建议值: "64.05 * 1.1/80 * 100=88.06875",
            浮动比: 1.3,
            阈值: 80
          }
        }
      }
    ],
    应用: [
      {
        参照集群: "hfa-pay-app-1@Redhat@pdata",
        同城集群: {
          "hfa-pay-app-1@Redhat@pdata": 4
        },
        当前集群资源: {
          Total: 4,
          cpu: 240,
          disk: 229579,
          memory: 695,
          物理机: 3,
          虚拟机: 1
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "1130Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.32, 0.3, 0.29, 0.32, 0.35, 0.37, 0.38, 0.41, 0.4, 0.43, 0.44, 0.45,
              0.44, 0.47, 0.48, 0.51, 0.5, 0.52, 0.54, 0.54, 0.52, 0.53, 0.53, 0.55,
              0.54, 0.57, 0.6, 0.58, 0.61, 0.64
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              709.24, 704.24, 708.3, 715.66, 722.76, 720.98, 722.83, 711.32, 711.13,
              698.23, 704.17, 720.13, 735.53, 742.33, 750.93, 730.89, 714.76, 739.09,
              726.32, 724.46, 726.32, 718.5, 700.96, 681.25, 680.09, 671.88, 668.71,
              691.93, 671.51, 677.75
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              84.8, 85.63, 86.17, 86.96, 87.31, 87.85, 87.57, 88.31, 88.14, 88.4,
              88.22, 88.8, 89.81, 90.23, 90.78, 90.72, 91.25, 91.77, 92.36, 92.96,
              93.91, 94.38, 94.71, 95.25, 95.84, 96.29, 96.28, 96.14, 96.83, 97.04
            ]
          ]
        },
        本地集群信息: [
          {
            component: "pay-app",
            cpu: 64,
            disk: 500,
            hostname: "hfa-pay-app-196-kzx",
            idc: "BJ-ZB",
            ip: "27.129.8.135",
            memory: 32,
            mtype: "p",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102134066939353",
            vip: null
          },
          {
            component: "pay-app",
            cpu: 64,
            disk: 102400,
            hostname: "hfa-pay-app-197-kzx",
            idc: "BJ-ZB",
            ip: "27.129.23.240",
            memory: 503,
            mtype: "p",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102363548040390",
            vip: null
          },
          {
            component: "pay-app",
            cpu: 48,
            disk: 24279,
            hostname: "hfa-pay-app-198-kzx",
            idc: "BJ-ZB",
            ip: "27.129.8.2",
            memory: 128,
            mtype: "p",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102016876935958",
            vip: null
          },
          {
            component: "pay-app",
            cpu: 64,
            disk: 102400,
            hostname: "hfa-pay-app-199-kzx",
            idc: "BJ-ZB",
            ip: "27.129.24.243",
            memory: 32,
            mtype: "v",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102106868624687",
            vip: "27.129.27.66"
          }
        ],
        算法: {
          CPU使用率: {
            增速: 1,
            建议值: "0.64 * 2/70 * 100=1.8285714285714285",
            浮动比: 2.2,
            阈值: 70
          },
          "Filesystem space available": {
            增速: -0.04,
            建议值: "750.93 * 0.96/80 * 100=901.116",
            浮动比: 1.16,
            阈值: 80
          },
          内存使用率: {
            增速: 0.14,
            建议值: "97.04 * 1.14/80 * 100=138.28199999999998",
            浮动比: 1.34,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-credit-app-2@Redhat@pdata",
        同城集群: {
          "hfa-credit-app-2@Redhat@pdata": 3
        },
        当前集群资源: {
          Total: 3,
          cpu: 160,
          disk: 1500,
          memory: 320,
          物理机: 1,
          虚拟机: 2
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "10Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.53, 0.53, 0.53, 0.51, 0.55, 0.54, 0.55, 0.58, 0.56, 0.56, 0.54, 0.54,
              0.56, 0.58, 0.56, 0.57, 0.6, 0.63, 0.64, 0.64, 0.66, 0.69, 0.68, 0.68,
              0.71, 0.73, 0.76, 0.79, 0.78, 0.78
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              6.12, 6.14, 5.98, 5.89, 5.77, 5.86, 5.7, 5.91, 5.92, 6.11, 6.08, 5.97,
              5.84, 5.94, 5.87, 5.84, 5.98, 6.01, 6.04, 5.98, 5.87, 5.83, 5.96, 6.01,
              5.84, 5.99, 5.84, 5.77, 5.91, 5.94
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              55.68, 55.72, 56.24, 56.35, 56.55, 56.49, 57.13, 57.36, 57.73, 57.96,
              58.39, 58.26, 58.62, 58.56, 58.9, 59.27, 59.49, 59.94, 60.25, 60.32,
              60.17, 60.31, 60.76, 61.04, 60.89, 60.81, 61.36, 61.87, 61.95, 61.87
            ]
          ]
        },
        本地集群信息: [
          {
            component: "credit-app",
            cpu: 64,
            disk: 500,
            hostname: "hfa-credit-app-200-kzx",
            idc: "BJ-ZB",
            ip: "27.129.14.63",
            memory: 128,
            mtype: "p",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102066639304161",
            vip: null
          },
          {
            component: "credit-app",
            cpu: 48,
            disk: 500,
            hostname: "hfa-credit-app-201-kzx",
            idc: "BJ-ZB",
            ip: "27.129.19.179",
            memory: 64,
            mtype: "v",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102162396907806",
            vip: "27.129.10.119"
          },
          {
            component: "credit-app",
            cpu: 48,
            disk: 500,
            hostname: "hfa-credit-app-202-kzx",
            idc: "BJ-ZB",
            ip: "27.129.22.67",
            memory: 128,
            mtype: "v",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102003297924995",
            vip: "27.129.17.120"
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.47,
            建议值: "0.79 * 1.47/70 * 100=1.659",
            浮动比: 1.67,
            阈值: 70
          },
          "Filesystem space available": {
            增速: -0.03,
            建议值: "6.14 * 0.97/80 * 100=7.444749999999999",
            浮动比: 1.17,
            阈值: 80
          },
          内存使用率: {
            增速: 0.11,
            建议值: "61.95 * 1.11/80 * 100=85.95562500000003",
            浮动比: 1.31,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-account-app-3@Redhat@pdata",
        同城集群: {
          "hfa-account-app-3@Redhat@pdata": 4
        },
        当前集群资源: {
          Total: 4,
          cpu: 192,
          disk: 589628,
          memory: 1390,
          物理机: 4,
          虚拟机: 0
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "2670Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.3, 0.28, 0.29, 0.28, 0.27, 0.29, 0.32, 0.35, 0.36, 0.37, 0.37, 0.35,
              0.33, 0.35, 0.36, 0.38, 0.38, 0.39, 0.41, 0.39, 0.37, 0.39, 0.42, 0.44,
              0.43, 0.42, 0.45, 0.47, 0.49, 0.49
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              1754.66, 1756.14, 1778.23, 1745.15, 1699.37, 1752.7, 1706.46, 1754.86,
              1740.55, 1694.51, 1643.4, 1681.78, 1647.45, 1606.31, 1572.83, 1621.72,
              1686.17, 1656.67, 1631.34, 1664.63, 1644.2, 1638.99, 1612.15, 1590.39,
              1634.93, 1676.55, 1667.05, 1633.47, 1598.77, 1579.78
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              164.9, 166.77, 166.69, 166.69, 168.1, 167.51, 169.14, 168.7, 170.63,
              170.07, 171.53, 172.08, 174, 173.31, 174.44, 173.82, 175.49, 174.93,
              174.57, 175.37, 175.76, 177.59, 178.21, 178.34, 180.18, 179.6, 179.68,
              179.51, 181.27, 180.92
            ]
          ]
        },
        本地集群信息: [
          {
            component: "account-app",
            cpu: 48,
            disk: 500,
            hostname: "hfa-account-app-203-kzx",
            idc: "SH-ZB",
            ip: "27.129.15.104",
            memory: 256,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102455872058868",
            vip: null
          },
          {
            component: "account-app",
            cpu: 48,
            disk: 243364,
            hostname: "hfa-account-app-204-kzx",
            idc: "SH-ZB",
            ip: "27.129.23.101",
            memory: 503,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102809051990509",
            vip: null
          },
          {
            component: "account-app",
            cpu: 32,
            disk: 102400,
            hostname: "hfa-account-app-205-kzx",
            idc: "SH-ZB",
            ip: "27.129.10.190",
            memory: 503,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102799927234649",
            vip: null
          },
          {
            component: "account-app",
            cpu: 64,
            disk: 243364,
            hostname: "hfa-account-app-206-kzx",
            idc: "SH-ZB",
            ip: "27.129.16.4",
            memory: 128,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102292207241058",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.63,
            建议值: "0.49 * 1.63/70 * 100=1.1409999999999998",
            浮动比: 1.83,
            阈值: 70
          },
          "Filesystem space available": {
            增速: -0.1,
            建议值: "1778.23 * 0.9/80 * 100=2000.5087500000002",
            浮动比: 1.1,
            阈值: 80
          },
          内存使用率: {
            增速: 0.1,
            建议值: "181.27 * 1.1/80 * 100=249.24625",
            浮动比: 1.3,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-loan-app-4@Redhat@pdata",
        同城集群: {
          "hfa-loan-app-4@Redhat@pdata": 4
        },
        当前集群资源: {
          Total: 4,
          cpu: 176,
          disk: 370543,
          memory: 352,
          物理机: 4,
          虚拟机: 0
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "1750Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.35, 0.37, 0.37, 0.4, 0.41, 0.38, 0.37, 0.38, 0.39, 0.41, 0.45, 0.44,
              0.42, 0.45, 0.44, 0.44, 0.47, 0.48, 0.46, 0.49, 0.47, 0.51, 0.5, 0.53,
              0.53, 0.51, 0.53, 0.52, 0.5, 0.51
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              1147.65, 1159.18, 1126.2, 1108.4, 1088, 1077.61, 1080.47, 1091.48,
              1123.25, 1116.05, 1118.72, 1120.13, 1090.27, 1081.67, 1109.62, 1105.61,
              1074.99, 1092.82, 1130.79, 1128.65, 1114.86, 1093.79, 1089.86, 1095.99,
              1116.06, 1097.07, 1135.18, 1150.66, 1165.98, 1161.9
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              47.85, 47.78, 47.78, 47.8, 48.05, 48.47, 48.53, 48.52, 48.9, 48.81,
              49.06, 48.97, 49.46, 49.61, 49.7, 49.91, 49.85, 50.02, 50.41, 50.36,
              50.3, 50.79, 51, 50.9, 50.92, 50.9, 50.99, 50.92, 51.01, 50.87
            ]
          ]
        },
        本地集群信息: [
          {
            component: "loan-app",
            cpu: 48,
            disk: 24279,
            hostname: "hfa-loan-app-207-kzx",
            idc: "SH-ZB",
            ip: "27.129.30.49",
            memory: 128,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102632036566734",
            vip: null
          },
          {
            component: "loan-app",
            cpu: 16,
            disk: 243364,
            hostname: "hfa-loan-app-208-kzx",
            idc: "SH-ZB",
            ip: "27.129.24.128",
            memory: 32,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102089976429939",
            vip: null
          },
          {
            component: "loan-app",
            cpu: 48,
            disk: 500,
            hostname: "hfa-loan-app-209-kzx",
            idc: "SH-ZB",
            ip: "27.129.9.80",
            memory: 128,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102914251446723",
            vip: null
          },
          {
            component: "loan-app",
            cpu: 64,
            disk: 102400,
            hostname: "hfa-loan-app-210-kzx",
            idc: "SH-ZB",
            ip: "27.129.28.186",
            memory: 64,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102708732604980",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.46,
            建议值: "0.53 * 1.46/70 * 100=1.1054285714285716",
            浮动比: 1.66,
            阈值: 70
          },
          "Filesystem space available": {
            增速: 0.01,
            建议值: "1165.98 * 1.01/80 * 100=1472.04975",
            浮动比: 1.21,
            阈值: 80
          },
          内存使用率: {
            增速: 0.06,
            建议值: "51.01 * 1.06/80 * 100=67.58824999999999",
            浮动比: 1.26,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-risk-app-5@Redhat@pdata",
        同城集群: {
          "hfa-risk-app-5@Redhat@pdata": 4
        },
        当前集群资源: {
          Total: 4,
          cpu: 192,
          disk: 248960,
          memory: 640,
          物理机: 4,
          虚拟机: 0
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "1270Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.59, 0.58, 0.56, 0.56, 0.57, 0.57, 0.56, 0.57, 0.57, 0.59, 0.58, 0.61,
              0.64, 0.66, 0.68, 0.66, 0.65, 0.63, 0.64, 0.68, 0.66, 0.65, 0.67, 0.68,
              0.67, 0.7, 0.68, 0.71, 0.72, 0.71
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              753.86, 739.01, 722.59, 714.66, 738.1, 746.38, 757.48, 739.1, 742.59,
              735.95, 717.61, 736.48, 729, 724.04, 744.03, 738.46, 759.15, 773.34,
              781.32, 806.76, 799.69, 823.74, 844.25, 834.82, 819.6, 834.72, 824.1,
              810.29, 823.82, 835.38
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              78.72, 78.65, 78.87, 78.97, 78.7, 78.93, 79.13, 78.9, 79.33, 80.18,
              81.04, 81.39, 82.34, 82.89, 83.17, 84.08, 84.82, 85.13, 85.18, 84.87,
              85.41, 85.95, 86.74, 86.49, 86.59, 86.95, 87.49, 88.17, 88.45, 88.85
            ]
          ]
        },
        本地集群信息: [
          {
            component: "risk-app",
            cpu: 48,
            disk: 243364,
            hostname: "hfa-risk-app-211-kzx",
            idc: "SH-ZB",
            ip: "27.129.24.211",
            memory: 256,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102415242791175",
            vip: null
          },
          {
            component: "risk-app",
            cpu: 32,
            disk: 2548,
            hostname: "hfa-risk-app-212-kzx",
            idc: "SH-ZB",
            ip: "27.129.2.154",
            memory: 64,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102741710662841",
            vip: null
          },
          {
            component: "risk-app",
            cpu: 64,
            disk: 2548,
            hostname: "hfa-risk-app-213-kzx",
            idc: "SH-ZB",
            ip: "27.129.3.34",
            memory: 64,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102602864265441",
            vip: null
          },
          {
            component: "risk-app",
            cpu: 48,
            disk: 500,
            hostname: "hfa-risk-app-214-kzx",
            idc: "SH-ZB",
            ip: "27.129.29.225",
            memory: 256,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102074241548776",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.2,
            建议值: "0.72 * 1.2/70 * 100=1.2342857142857144",
            浮动比: 1.4,
            阈值: 70
          },
          "Filesystem space available": {
            增速: 0.11,
            建议值: "844.25 * 1.11/80 * 100=1171.396875",
            浮动比: 1.31,
            阈值: 80
          },
          内存使用率: {
            增速: 0.13,
            建议值: "88.85 * 1.13/80 * 100=125.50062499999997",
            浮动比: 1.33,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-fund-app-6@Redhat@pdata",
        同城集群: {
          "hfa-fund-app-6@Redhat@pdata": 2
        },
        当前集群资源: {
          Total: 2,
          cpu: 80,
          disk: 245912,
          memory: 160,
          物理机: 2,
          虚拟机: 0
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "2450Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.58, 0.61, 0.62, 0.64, 0.62, 0.62, 0.6, 0.59, 0.59, 0.62, 0.62, 0.63,
              0.66, 0.65, 0.64, 0.64, 0.62, 0.65, 0.63, 0.62, 0.62, 0.61, 0.62, 0.65,
              0.69, 0.7, 0.71, 0.72, 0.74, 0.76
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              1467.14, 1521.04, 1556.78, 1543.62, 1506.02, 1540.83, 1594.52, 1598.28,
              1609.03, 1592.24, 1631.79, 1631.5, 1597.66, 1566.33, 1594.15, 1550.09,
              1532.72, 1501.73, 1480.58, 1456.41, 1483.92, 1442.01, 1426.91, 1468.15,
              1475.21, 1459.35, 1457.34, 1511.04, 1472.38, 1525.09
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              47.1, 47.33, 47.27, 47.23, 47.28, 47.62, 47.76, 48.2, 48.11, 48.23, 48.2,
              48.5, 48.8, 49.01, 48.96, 49.17, 49.63, 50.07, 50.35, 50.56, 50.47,
              50.75, 51.22, 51.12, 51.58, 51.79, 52.01, 52.2, 52.07, 52.01
            ]
          ]
        },
        本地集群信息: [
          {
            component: "fund-app",
            cpu: 48,
            disk: 2548,
            hostname: "hfa-fund-app-215-kzx",
            idc: "SH-ZB",
            ip: "27.129.21.75",
            memory: 128,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102798308521509",
            vip: null
          },
          {
            component: "fund-app",
            cpu: 32,
            disk: 243364,
            hostname: "hfa-fund-app-216-kzx",
            idc: "SH-ZB",
            ip: "27.129.4.12",
            memory: 32,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102908020377159",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.31,
            建议值: "0.76 * 1.31/70 * 100=1.4222857142857144",
            浮动比: 1.51,
            阈值: 70
          },
          "Filesystem space available": {
            增速: 0.04,
            建议值: "1631.79 * 1.04/80 * 100=2121.327",
            浮动比: 1.24,
            阈值: 80
          },
          内存使用率: {
            增速: 0.1,
            建议值: "52.2 * 1.1/80 * 100=71.775",
            浮动比: 1.3,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-channel-app-7@Redhat@pdata",
        同城集群: {
          "hfa-channel-app-7@Redhat@pdata": 3
        },
        当前集群资源: {
          Total: 3,
          cpu: 128,
          disk: 229079,
          memory: 384,
          物理机: 3,
          虚拟机: 0
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "1530Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.41, 0.43, 0.44, 0.47, 0.5, 0.53, 0.55, 0.53, 0.53, 0.52, 0.5, 0.51,
              0.5, 0.53, 0.51, 0.55, 0.58, 0.6, 0.61, 0.62, 0.6, 0.59, 0.57, 0.58,
              0.57, 0.55, 0.56, 0.55, 0.57, 0.56
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              915.67, 942.1, 918.38, 941.38, 959, 948.7, 940.57, 954.97, 930.62,
              906.65, 882.1, 887.85, 885.6, 906.6, 917.3, 942.58, 933.94, 913.53,
              936.63, 916.52, 944.04, 940.79, 926.38, 931.01, 952.86, 963.38, 937.58,
              965.7, 998.95, 1021.02
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              59.99, 60.68, 61.03, 61.77, 62.17, 62.45, 63.18, 63.77, 63.86, 64.13,
              64.63, 64.69, 64.6, 64.47, 65.16, 65.25, 65.67, 65.9, 65.76, 65.91,
              66.22, 66.94, 66.85, 67.52, 67.38, 67.39, 68.02, 68.7, 68.89, 69.34
            ]
          ]
        },
        本地集群信息: [
          {
            component: "channel-app",
            cpu: 64,
            disk: 102400,
            hostname: "hfa-channel-app-217-kzx",
            idc: "BJ-ZB",
            ip: "27.129.29.132",
            memory: 256,
            mtype: "p",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102816207408905",
            vip: null
          },
          {
            component: "channel-app",
            cpu: 16,
            disk: 24279,
            hostname: "hfa-channel-app-218-kzx",
            idc: "BJ-ZB",
            ip: "27.129.19.113",
            memory: 64,
            mtype: "p",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102514397528022",
            vip: null
          },
          {
            component: "channel-app",
            cpu: 48,
            disk: 102400,
            hostname: "hfa-channel-app-219-kzx",
            idc: "BJ-ZB",
            ip: "27.129.12.97",
            memory: 64,
            mtype: "p",
            net_zone_code: "BJ-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102080196142196",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.37,
            建议值: "0.62 * 1.37/70 * 100=1.2134285714285713",
            浮动比: 1.57,
            阈值: 70
          },
          "Filesystem space available": {
            增速: 0.12,
            建议值: "1021.02 * 1.12/80 * 100=1429.428",
            浮动比: 1.32,
            阈值: 80
          },
          内存使用率: {
            增速: 0.16,
            建议值: "69.34 * 1.16/80 * 100=100.54299999999999",
            浮动比: 1.36,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-settle-app-8@Redhat@pdata",
        同城集群: {
          "hfa-settle-app-8@Redhat@pdata": 4
        },
        当前集群资源: {
          Total: 4,
          cpu: 160,
          disk: 27827,
          memory: 1294,
          物理机: 4,
          虚拟机: 0
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "140Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.34, 0.36, 0.37, 0.35, 0.34, 0.33, 0.36, 0.36, 0.37, 0.37, 0.38, 0.41,
              0.42, 0.41, 0.41, 0.43, 0.46, 0.47, 0.47, 0.49, 0.51, 0.52, 0.54, 0.55,
              0.58, 0.59, 0.59, 0.61, 0.6, 0.58
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              84.27, 83.01, 84.2, 85.84, 86.11, 88.17, 87.81, 88.36, 87.62, 89.24,
              92.02, 89.85, 90.42, 89.39, 90.26, 90.16, 90.21, 88.33, 90.48, 92.2,
              90.76, 93.56, 93.44, 91.79, 94.38, 92.12, 90.15, 89.44, 91.42, 88.99
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              148.98, 148.4, 148.56, 149.49, 149.96, 150.69, 151.18, 151.08, 152.65,
              152.34, 153.94, 154.33, 155.33, 155.77, 157.67, 157.14, 158.19, 159.94,
              160.87, 161.51, 161.52, 162.22, 164.09, 165.6, 167.44, 167.71, 167.43,
              169.11, 170.69, 170.46
            ]
          ]
        },
        本地集群信息: [
          {
            component: "settle-app",
            cpu: 32,
            disk: 24279,
            hostname: "hfa-settle-app-220-kzx",
            idc: "SH-ZB",
            ip: "27.129.12.51",
            memory: 256,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102249504446983",
            vip: null
          },
          {
            component: "settle-app",
            cpu: 64,
            disk: 500,
            hostname: "hfa-settle-app-221-kzx",
            idc: "SH-ZB",
            ip: "27.129.23.44",
            memory: 32,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102630140244960",
            vip: null
          },
          {
            component: "settle-app",
            cpu: 16,
            disk: 2548,
            hostname: "hfa-settle-app-222-kzx",
            idc: "SH-ZB",
            ip: "27.129.28.204",
            memory: 503,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102248924285173",
            vip: null
          },
          {
            component: "settle-app",
            cpu: 48,
            disk: 500,
            hostname: "hfa-settle-app-223-kzx",
            idc: "SH-ZB",
            ip: "27.129.16.119",
            memory: 503,
            mtype: "p",
            net_zone_code: "SH-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102433620214462",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.71,
            建议值: "0.61 * 1.71/70 * 100=1.490142857142857",
            浮动比: 1.91,
            阈值: 70
          },
          "Filesystem space available": {
            增速: 0.06,
            建议值: "94.38 * 1.06/80 * 100=125.05350000000001",
            浮动比: 1.26,
            阈值: 80
          },
          内存使用率: {
            增速: 0.14,
            建议值: "170.69 * 1.14/80 * 100=243.23324999999994",
            浮动比: 1.34,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-pay-app-9@Redhat@pdata",
        同城集群: {
          "hfa-pay-app-9@Redhat@pdata": 3
        },
        当前集群资源: {
          Total: 3,
          cpu: 96,
          disk: 129227,
          memory: 887,
          物理机: 2,
          虚拟机: 1
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "870Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.42, 0.45, 0.48, 0.51, 0.49, 0.47, 0.49, 0.48, 0.49, 0.52, 0.54, 0.54,
              0.52, 0.53, 0.52, 0.55, 0.58, 0.57, 0.59, 0.61, 0.59, 0.6, 0.58, 0.56,
              0.55, 0.54, 0.54, 0.57, 0.56, 0.56
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              526.82, 534.5, 546.86, 551.03, 556.11, 544.24, 556.52, 559.68, 547.92,
              549.74, 547.2, 559.39, 570.65, 578.89, 576.79, 579.4, 571.77, 570.38,
              562.47, 561.55, 546.63, 543.75, 536.46, 550.27, 536.77, 551.36, 553.03,
              560.81, 569.12, 561.16
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              138.92, 139.79, 141.39, 142.34, 142.68, 143.83, 144.89, 146.31, 146.4,
              146.12, 146.97, 146.38, 148.04, 148.31, 147.91, 148.81, 148.6, 149.24,
              149.34, 150.85, 150.61, 150.78, 151.03, 151.98, 151.5, 152.92, 154.08,
              154.86, 155.82, 155.66
            ]
          ]
        },
        本地集群信息: [
          {
            component: "pay-app",
            cpu: 32,
            disk: 24279,
            hostname: "hfa-pay-app-224-kzx",
            idc: "HF-ZB",
            ip: "27.129.28.10",
            memory: 128,
            mtype: "v",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102354272991418",
            vip: "27.129.12.236"
          },
          {
            component: "pay-app",
            cpu: 16,
            disk: 2548,
            hostname: "hfa-pay-app-225-kzx",
            idc: "HF-ZB",
            ip: "27.129.25.24",
            memory: 503,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102360600233078",
            vip: null
          },
          {
            component: "pay-app",
            cpu: 48,
            disk: 102400,
            hostname: "hfa-pay-app-226-kzx",
            idc: "HF-ZB",
            ip: "27.129.8.77",
            memory: 256,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102418212085962",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.33,
            建议值: "0.61 * 1.33/70 * 100=1.159",
            浮动比: 1.53,
            阈值: 70
          },
          "Filesystem space available": {
            增速: 0.07,
            建议值: "579.4 * 1.07/80 * 100=774.9475",
            浮动比: 1.27,
            阈值: 80
          },
          内存使用率: {
            增速: 0.12,
            建议值: "155.82 * 1.12/80 * 100=218.148",
            浮动比: 1.32,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-credit-app-10@Redhat@pdata",
        同城集群: {
          "hfa-credit-app-10@Redhat@pdata": 4
        },
        当前集群资源: {
          Total: 4,
          cpu: 128,
          disk: 246912,
          memory: 951,
          物理机: 4,
          虚拟机: 0
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "1240Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.48, 0.46, 0.45, 0.44, 0.44, 0.47, 0.5, 0.52, 0.53, 0.54, 0.55, 0.53,
              0.52, 0.5, 0.48, 0.49, 0.48, 0.46, 0.48, 0.49, 0.48, 0.47, 0.46, 0.44,
              0.45, 0.44, 0.42, 0.41, 0.44, 0.42
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              719.81, 699.48, 698.43, 679.25, 703.19, 693.88, 713.98, 693.02, 702.01,
              726.78, 745.6, 764.19, 742.46, 743.71, 766.92, 746.79, 725.93, 711.35,
              736.94, 729.93, 740.96, 758.02, 755.88, 743.95, 743.33, 746.27, 772.96,
              785.78, 808.39, 827.92
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              99.85, 100.03, 100.83, 101.11, 100.65, 101.84, 101.76, 102.81, 103.17,
              104.01, 105.28, 105.36, 106.05, 107.45, 108.73, 109.78, 111.19, 111.09,
              111.94, 111.86, 111.66, 111.77, 112.46, 112.65, 114.04, 114.58, 115.51,
              116.53, 116.66, 117.62
            ]
          ]
        },
        本地集群信息: [
          {
            component: "credit-app",
            cpu: 64,
            disk: 500,
            hostname: "hfa-credit-app-227-kzx",
            idc: "HF-ZB",
            ip: "27.129.25.94",
            memory: 64,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102189102560281",
            vip: null
          },
          {
            component: "credit-app",
            cpu: 32,
            disk: 500,
            hostname: "hfa-credit-app-228-kzx",
            idc: "HF-ZB",
            ip: "27.129.13.14",
            memory: 256,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102420488357543",
            vip: null
          },
          {
            component: "credit-app",
            cpu: 16,
            disk: 2548,
            hostname: "hfa-credit-app-229-kzx",
            idc: "HF-ZB",
            ip: "27.129.6.144",
            memory: 128,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102105710744857",
            vip: null
          },
          {
            component: "credit-app",
            cpu: 16,
            disk: 243364,
            hostname: "hfa-credit-app-230-kzx",
            idc: "HF-ZB",
            ip: "27.129.4.99",
            memory: 503,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102664361834526",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: -0.12,
            建议值: "0.55 * 0.88/70 * 100=0.6914285714285715",
            浮动比: 1.08,
            阈值: 70
          },
          "Filesystem space available": {
            增速: 0.15,
            建议值: "827.92 * 1.15/80 * 100=1190.1349999999998",
            浮动比: 1.35,
            阈值: 80
          },
          内存使用率: {
            增速: 0.18,
            建议值: "117.62 * 1.18/80 * 100=173.48949999999996",
            浮动比: 1.38,
            阈值: 80
          }
        }
      },
      {
        参照集群: "hfa-account-app-11@Redhat@pdata",
        同城集群: {
          "hfa-account-app-11@Redhat@pdata": 4
        },
        当前集群资源: {
          Total: 4,
          cpu: 192,
          disk: 348812,
          memory: 576,
          物理机: 4,
          虚拟机: 0
        },
        推荐规格: {
          CPU: "2c",
          内存: "2G",
          磁盘: "1930Gb"
        },
        数据: {
          CPU使用率: [
            SUMMARY_DATES,
            [
              0.46, 0.45, 0.47, 0.45, 0.44, 0.44, 0.46, 0.48, 0.49, 0.52, 0.55, 0.58,
              0.56, 0.53, 0.55, 0.54, 0.53, 0.52, 0.54, 0.53, 0.55, 0.57, 0.61, 0.62,
              0.65, 0.68, 0.68, 0.71, 0.71, 0.72
            ]
          ],
          "Filesystem space available": [
            SUMMARY_DATES,
            [
              1046.24, 1046.96, 1034.4, 1036, 1009.75, 1046.07, 1025.72, 1051.38,
              1079.5, 1110.71, 1124.66, 1136.32, 1157.83, 1171.7, 1199.92, 1231.73,
              1201.87, 1183.8, 1178.91, 1197.81, 1211.93, 1181.5, 1198.19, 1205.86,
              1215.42, 1245.73, 1224.69, 1257.43, 1289.97, 1265.33
            ]
          ],
          内存使用率: [
            SUMMARY_DATES,
            [
              76.62, 76.71, 76.43, 76.76, 76.67, 77.17, 77.16, 77.3, 77.02, 77.49,
              77.29, 77.87, 78.04, 78.23, 79.06, 79.13, 79.04, 79.55, 79.41, 79.21,
              79.13, 79.73, 79.77, 79.52, 80.04, 80.71, 81.53, 81.59, 81.56, 81.52
            ]
          ]
        },
        本地集群信息: [
          {
            component: "account-app",
            cpu: 16,
            disk: 500,
            hostname: "hfa-account-app-231-kzx",
            idc: "HF-ZB",
            ip: "27.129.5.146",
            memory: 32,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102128247022628",
            vip: null
          },
          {
            component: "account-app",
            cpu: 64,
            disk: 243364,
            hostname: "hfa-account-app-232-kzx",
            idc: "HF-ZB",
            ip: "27.129.29.167",
            memory: 256,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.7.9.(Maipo)",
            sn: "2102416272308677",
            vip: null
          },
          {
            component: "account-app",
            cpu: 64,
            disk: 102400,
            hostname: "hfa-account-app-233-kzx",
            idc: "HF-ZB",
            ip: "27.129.19.149",
            memory: 32,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "Red.Hat.Enterprise.Linux.Server.release.8.4.(Ootpa)",
            sn: "2102544629573822",
            vip: null
          },
          {
            component: "account-app",
            cpu: 48,
            disk: 2548,
            hostname: "hfa-account-app-234-kzx",
            idc: "HF-ZB",
            ip: "27.129.25.152",
            memory: 256,
            mtype: "p",
            net_zone_code: "HF-ZB/SDN/ZH/SCYW",
            os: "CentOS.Linux.release.7.9.2009.(Core)",
            sn: "2102289563655853",
            vip: null
          }
        ],
        算法: {
          CPU使用率: {
            增速: 0.57,
            建议值: "0.72 * 1.57/70 * 100=1.614857142857143",
            浮动比: 1.77,
            阈值: 70
          },
          "Filesystem space available": {
            增速: 0.21,
            建议值: "1289.97 * 1.21/80 * 100=1951.0796249999999",
            浮动比: 1.41,
            阈值: 80
          },
          内存使用率: {
            增速: 0.06,
            建议值: "81.59 * 1.06/80 * 100=108.10675",
            浮动比: 1.26,
            阈值: 80
          }
        }
      }
    ],
  },
  pm: 125,
  total: 139,
  vm: 14,
}

export default summaryRes;
