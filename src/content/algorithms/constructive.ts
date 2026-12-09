import type { Algorithm } from "../types";

export const constructiveAlgorithms: Algorithm[] = [
{
  "id": "nearest-neighbor",
  "name": "最近邻",
  "nameEn": "Nearest Neighbor",
  "summary": "从一座城市出发，每次走到最近的未访问城市，最后连回起点。这是旅行商最短的构造规则。",
  "family": "构造启发式",
  "tasks": [
    "routing",
    "combinatorial"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "最近邻",
    "NN",
    "nearest neighbor"
  ],
  "principle": [
    {
      "title": "只看下一步",
      "paragraphs": [
        "最近邻是贪心构造在回路上的样子。当前站在城市 i，下一步是使 $D_{ij}$ 最小且还没访问的 j。走完所有城市后把最后一站和起点连上。整个过程不回头，也不和别的路线比较。",
        "起点不同，回路就不同。把每个起点都试一遍，留下最短的一条，仍然是构造，不是局部搜索。它给 2-opt 和 Lin–Kernighan 一个合法的初始回路。"
      ],
      "formula": {
        "tex": "j^{\\star}=\\arg\\min_{j \\notin S} D_{ij}",
        "caption": "S 是已经访问过的城市。最后一条边是终点到起点，不在这个逐步选择里。"
      }
    },
    {
      "title": "它错在哪里",
      "paragraphs": [
        "早期总挑近的，远的城市被留到最后，收尾时往往要跨很大一段。欧氏平面上它还有一个典型毛病：圈还没合拢时，路径会把一些城市隔在外面，最后用长边去够。",
        "Rosenkrantz 等人分析过最近邻的最坏情况，它不是常数近似。所以「最近」不是「整体短」的证明。示例对 10 个城市从 0 号出发走一遍，并和随后可以做的 2-opt 分开，这一页只构造。"
      ]
    },
    {
      "title": "和插入启发式",
      "paragraphs": [
        "最近邻每次延长路径的末端。插入启发式维护的是一条已经闭合的小回路，把外面的城市嵌进代价最小的边。两者都是构造，邻域完全不同。城市分布很不均匀时，插入通常比最近邻少一些收尾的长边。"
      ]
    }
  ],
  "pros": [
    "线性次数的距离查询就能得到一条合法回路。",
    "实现只有一个循环，适合当任何改进算法的起点。",
    "换起点就能得到一批不同的构造解。"
  ],
  "cons": [
    "不回头，最后几座城市常常留下很长的边。",
    "没有最坏情况的常数近似比。"
  ],
  "pitfalls": [
    {
      "title": "忘了回到起点",
      "detail": "路径长度少算最后一条边，会比任何闭合回路都好看，比较就失效了。"
    },
    {
      "title": "距离矩阵不对称还按对称写",
      "detail": "最近邻本身可以用于非对称距离，但回边必须用 D[last, start]，不能用转置。"
    }
  ],
  "knobs": [
    {
      "name": "起点",
      "hint": "试遍所有起点，计算量只乘上城市数。"
    },
    {
      "name": "并列时选谁",
      "hint": "距离相同要有固定的打破规则，否则结果随字典序乱变。"
    }
  ],
  "python": [
    {
      "filename": "nearest_neighbor.py",
      "caption": "10 个城市，从 0 号出发，每次走向最近的未访问城市，最后闭合回路。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\nxy = np.array([\n    [0.12, 0.18], [0.82, 0.14], [0.90, 0.72], [0.42, 0.93],\n    [0.18, 0.64], [0.63, 0.48], [0.08, 0.88], [0.74, 0.30],\n    [0.33, 0.40], [0.55, 0.78],\n])\nn = len(xy)\nD = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)\n\ndef tour_len(tour):\n    t = np.asarray(tour, dtype=int)\n    return float(D[t, np.roll(t, -1)].sum())\n\ndef nearest_neighbor(start=0):\n    left = set(range(n))\n    left.remove(start)\n    tour = [start]\n    while left:\n        i = tour[-1]\n        j = min(left, key=lambda k: D[i, k])\n        left.remove(j)\n        tour.append(j)\n    return tour\n\ntour = nearest_neighbor(0)\nprint(\"best\", round(tour_len(tour), 6))\n"
    }
  ],
  "related": [
    "insertion",
    "two-opt",
    "greedy"
  ],
  "sources": [
    "Rosenkrantz, D. J., Stearns, R. E., Lewis, P. M. An analysis of several heuristics for the traveling salesman problem. SIAM Journal on Computing, 1977."
  ]
},
{
  "id": "two-opt",
  "name": "2-opt",
  "nameEn": "2-opt",
  "summary": "删掉回路上两条边，把中间那段路径反过来重接。反复做，直到任何一次反转都不再变短。",
  "family": "构造启发式",
  "tasks": [
    "routing",
    "combinatorial"
  ],
  "libraries": [
    "纯 NumPy",
    "python-tsp"
  ],
  "aliases": [
    "2-opt",
    "两交换",
    "Croes"
  ],
  "principle": [
    {
      "title": "一次反转就是换两条边",
      "paragraphs": [
        "回路是一个环。选定下标 i 和 k，把 i 到 k 这一段反转，等价于删掉进入这段的边和离开这段的边，再用另外两条边接上。城市集合不变，所以结果仍是一条合法回路。",
        "若新的两条边比删掉的两条短，这次移动就接受。Croes 在 1958 年用它解旅行商。它特别擅长拆掉平面上的交叉：交叉的两条边换成不交叉的两条，长度在欧氏距离下不会变长。"
      ],
      "formula": {
        "tex": "\\Delta = D_{a,d}+D_{b,c}-D_{a,b}-D_{c,d}",
        "caption": "反转后 Δ 为负才接受。a-b 与 c-d 是被删的边，a-d 与 b-c 是新边。"
      }
    },
    {
      "title": "停下来只是 2-opt 最优",
      "paragraphs": [
        "所有可能的反转都不再改进时，回路是 2-opt 局部最优。它还可以被 3-opt 或 Lin–Kernighan 改进，因为那些邻域一次改更多条边。把 2-opt 最优说成全局最优是错的。",
        "示例从最近邻出发，用首次改进：找到一个能变短的反转就立刻接受，然后重新扫描，直到一整轮没有改进。n = 10 时邻域很小，可以扫完。"
      ]
    },
    {
      "title": "和随机 2-opt 邻居",
      "paragraphs": [
        "模拟退火、禁忌搜索里的「随机 2-opt」只抽一对 (i, k)，不保证扫完整邻域。这一页的 2-opt 是把邻域搜索到局部最优。前者是移动生成器，后者是一个独立的启发式。"
      ]
    }
  ],
  "pros": [
    "实现短，欧氏实例上能很快拆掉交叉。",
    "是几乎所有旅行商元启发式的内层改进。",
    "局部最优的定义清楚，便于当基线。"
  ],
  "cons": [
    "一次只改两条边，更深的绕路拆不掉。",
    "最坏情况下到达局部最优的步数可以很长，虽然小实例看不出来。"
  ],
  "pitfalls": [
    {
      "title": "反转整条回路还当成改进",
      "detail": "整圈反向长度不变。下标要避免这种空操作，并用公差比较浮点。"
    },
    {
      "title": "只做一轮扫描",
      "detail": "接受一次之后，前面的边也可能又能改进。要重复到没有改进为止才算 2-opt。"
    }
  ],
  "knobs": [
    {
      "name": "首次改进或最陡",
      "hint": "首次改进更快找到第一步。最陡每步更贵，小 n 上差别不大。"
    },
    {
      "name": "初始回路",
      "hint": "最近邻或插入。初始越差，2-opt 要修的交叉越多。"
    }
  ],
  "python": [
    {
      "filename": "two_opt.py",
      "caption": "最近邻之后做首次改进的 2-opt，直到任何一段反转都不再缩短回路。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\nxy = np.array([\n    [0.12, 0.18], [0.82, 0.14], [0.90, 0.72], [0.42, 0.93],\n    [0.18, 0.64], [0.63, 0.48], [0.08, 0.88], [0.74, 0.30],\n    [0.33, 0.40], [0.55, 0.78],\n])\nn = len(xy)\nD = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)\n\ndef tour_len(tour):\n    t = np.asarray(tour, dtype=int)\n    return float(D[t, np.roll(t, -1)].sum())\n\ndef nearest_neighbor(start=0):\n    left = set(range(n))\n    left.remove(start)\n    tour = [start]\n    while left:\n        i = tour[-1]\n        j = min(left, key=lambda k: D[i, k])\n        left.remove(j)\n        tour.append(j)\n    return tour\n\ndef two_opt(tour):\n    tour = list(tour)\n    improved = True\n    while improved:\n        improved = False\n        best_len = tour_len(tour)\n        for i in range(n):\n            for k in range(i + 1, n):\n                cand = tour[:i] + list(reversed(tour[i:k + 1])) + tour[k + 1:]\n                val = tour_len(cand)\n                if val + 1e-12 < best_len:\n                    tour = cand\n                    best_len = val\n                    improved = True\n                    break\n            if improved:\n                break\n    return tour\n\ndef neighbor(tour):\n    i, k = sorted(int(x) for x in rng.choice(n, size=2, replace=False))\n    if k == i:\n        return tour[:]\n    return tour[:i] + list(reversed(tour[i:k + 1])) + tour[k + 1:]\n\ntour = two_opt(nearest_neighbor(0))\nprint(\"best\", round(tour_len(tour), 6))\n"
    }
  ],
  "related": [
    "three-opt",
    "lin-kernighan",
    "nearest-neighbor"
  ],
  "sources": [
    "Croes, G. A. A method for solving traveling-salesman problems. Operations Research, 1958."
  ]
},
{
  "id": "three-opt",
  "name": "3-opt",
  "nameEn": "3-opt",
  "summary": "一次删掉三条边，在不把回路拆成两截的前提下尝试重接，能改进一些 2-opt 已经停住的回路。",
  "family": "构造启发式",
  "tasks": [
    "routing",
    "combinatorial"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "3-opt",
    "三交换",
    "Lin"
  ],
  "principle": [
    {
      "title": "三条边的重接",
      "paragraphs": [
        "把回路切成三段。只反转其中一段，其实是 2-opt。3-opt 额外允许把三段的顺序重排，而不只是各自反向。合法的重接必须仍然是一个环：每座城市出现一次。",
        "Lin 在 1965 年系统用了 3-opt。它能拆掉 2-opt 拆不掉的绕路，代价是要枚举三个切点。城市数一多，完整 3-opt 比 2-opt 贵一个数量级，所以后来的 Lin–Kernighan 不再无限制地枚举第三个点。"
      ],
      "formula": {
        "tex": "(A,B,C) \\rightarrow (A,C,B)",
        "caption": "三段路径的一种重排。还要把某一段反向的情形都算上，才覆盖经典 3-opt。"
      }
    },
    {
      "title": "示例枚举切点并重排三段",
      "paragraphs": [
        "在 n = 10 的回路上，枚举两个切点把环分成三段，尝试把后两段对调，以及把其中一段反转后再对调。只要长度下降就接受，并从头再搜。初始回路用最近邻。",
        "因为包含了单段反转，它至少不差于 2-opt。打印的是搜索停止后的回路长度。"
      ]
    },
    {
      "title": "和 Lin–Kernighan",
      "paragraphs": [
        "3-opt 把深度固定成 3。Lin–Kernighan 允许这条交替路径继续加长，但只在累计增益还为正的时候加。要更快的高质量回路，用后者；要一个说得清的邻域，用 3-opt。"
      ]
    }
  ],
  "pros": [
    "能改进 2-opt 的局部最优。",
    "邻域定义完整，适合做对照实验。",
    "小规模实例上可以枚举到真正的 3-opt 最优。"
  ],
  "cons": [
    "三个切点的组合使大实例上每一步都很贵。",
    "仍然可能停在不是全局最优的回路上。"
  ],
  "pitfalls": [
    {
      "title": "只实现对调、不反转",
      "detail": "少掉一批经典 3-opt 移动，遇到交叉时可能反而不如 2-opt。"
    },
    {
      "title": "重接后城市重复",
      "detail": "切片拼接时最容易把某一段用两次。每接受一次都应检查集合大小仍是 n。"
    }
  ],
  "knobs": [
    {
      "name": "是否包含 2-opt 移动",
      "hint": "包含的话，3-opt 单独跑就够，不必先跑一轮 2-opt。"
    },
    {
      "name": "首次或最陡",
      "hint": "首次改进在 n 较大时必要，否则一层枚举就要三次方。"
    }
  ],
  "python": [
    {
      "filename": "three_opt.py",
      "caption": "最近邻出发。枚举两处切割，尝试段对调和带反转的重接，直到没有更短的接法。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\nxy = np.array([\n    [0.12, 0.18], [0.82, 0.14], [0.90, 0.72], [0.42, 0.93],\n    [0.18, 0.64], [0.63, 0.48], [0.08, 0.88], [0.74, 0.30],\n    [0.33, 0.40], [0.55, 0.78],\n])\nn = len(xy)\nD = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)\n\ndef tour_len(tour):\n    t = np.asarray(tour, dtype=int)\n    return float(D[t, np.roll(t, -1)].sum())\n\ndef nearest_neighbor(start=0):\n    left = set(range(n))\n    left.remove(start)\n    tour = [start]\n    while left:\n        i = tour[-1]\n        j = min(left, key=lambda k: D[i, k])\n        left.remove(j)\n        tour.append(j)\n    return tour\n\ndef candidates(tour):\n    out = []\n    for i in range(1, n - 1):\n        for j in range(i + 1, n):\n            a, b, c = tour[:i], tour[i:j], tour[j:]\n            out.append(a + b[::-1] + c)\n            out.append(a + c + b)\n            out.append(a + c[::-1] + b)\n            out.append(a + c + b[::-1])\n            out.append(a + list(reversed(c)) + list(reversed(b)))\n    return out\n\ntour = nearest_neighbor(0)\nimproved = True\nwhile improved:\n    improved = False\n    base = tour_len(tour)\n    for cand in candidates(tour):\n        if len(set(cand)) != n:\n            continue\n        if tour_len(cand) + 1e-12 < base:\n            tour = cand\n            improved = True\n            break\nprint(\"best\", round(tour_len(tour), 6))\n"
    }
  ],
  "related": [
    "two-opt",
    "lin-kernighan",
    "or-opt"
  ],
  "sources": [
    "Lin, S. Computer solutions of the traveling salesman problem. Bell System Technical Journal, 1965."
  ]
},
{
  "id": "or-opt",
  "name": "Or-opt",
  "nameEn": "Or-opt",
  "summary": "把连续的 1 座、2 座或 3 座城市从回路上摘下来，插到另一个位置，只接受更短的插法。",
  "family": "构造启发式",
  "tasks": [
    "routing",
    "combinatorial"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "Or-opt",
    "段搬迁"
  ],
  "principle": [
    {
      "title": "搬一小段，而不是反转",
      "paragraphs": [
        "Or-opt 取回路上连续的 k 座城市，k 为 1、2 或 3，把这段剪下来，再插到另一条边的中间。它是 3-opt 的一个子集：很多有用的 3-opt 重接正好相当于搬动一段很短的路径，但枚举量小得多。",
        "Or 在血液运输的路径问题里用它代替完整 3-opt。k 从小到大试。小段先搬，常常已经把「一座城市明显站错位置」修好了。"
      ],
      "formula": {
        "tex": "k \\in \\{1,2,3\\}",
        "caption": "只搬这么短的段。更长的搬动留给大邻域搜索或 Lin–Kernighan。"
      }
    },
    {
      "title": "插入代价可以增量算",
      "paragraphs": [
        "摘掉一段，两边的城市直接相连，节约的是原有两条边减去新的跨越边。再插回去时，增加的是两头接到新邻居的边、减去被撑开的那条边。不必每次都把整条回路的长度重算，不过 n = 10 时重算也一样清楚。",
        "示例从最近邻出发，按 k = 1、2、3 的顺序找第一个能变短的搬动，接受后从头再来，直到三种长度都无法改进。"
      ]
    },
    {
      "title": "和 2-opt 一起用",
      "paragraphs": [
        "2-opt 擅长拆交叉，Or-opt 擅长把一小串城市挪到回路的另一侧。很多路线代码两种都做。只做 Or-opt 时，交叉的长边可能还留着，需要再扫一次反转。读的时候把这一段和同页公式对着看。"
      ]
    }
  ],
  "pros": [
    "比完整 3-opt 便宜，又覆盖了最常用的那类重接。",
    "k = 1 就是把一座城市换个位置，调试时很好看。",
    "适合接在最近邻或节约算法后面。"
  ],
  "cons": [
    "搬不动很长的错误片段。",
    "仍然是局部搜索，停住不等于全局最优。"
  ],
  "pitfalls": [
    {
      "title": "插入位置落在段的内部",
      "detail": "等于没搬。切点和插入点要错开这段的原位置。"
    },
    {
      "title": "k 只取 1",
      "detail": "那就只是搬迁邻域，Or-opt 的 2 和 3 没有用上。"
    }
  ],
  "knobs": [
    {
      "name": "最大段长",
      "hint": "经典是 3。加大会更接近任意段重排，也更慢。"
    },
    {
      "name": "顺序",
      "hint": "先尝试短段，短段能改进就不必先付长段的枚举。"
    }
  ],
  "python": [
    {
      "filename": "or_opt.py",
      "caption": "最近邻之后，尝试把 1 到 3 座连续城市搬到别的位置，直到不能再缩短。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\nxy = np.array([\n    [0.12, 0.18], [0.82, 0.14], [0.90, 0.72], [0.42, 0.93],\n    [0.18, 0.64], [0.63, 0.48], [0.08, 0.88], [0.74, 0.30],\n    [0.33, 0.40], [0.55, 0.78],\n])\nn = len(xy)\nD = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)\n\ndef tour_len(tour):\n    t = np.asarray(tour, dtype=int)\n    return float(D[t, np.roll(t, -1)].sum())\n\ndef nearest_neighbor(start=0):\n    left = set(range(n))\n    left.remove(start)\n    tour = [start]\n    while left:\n        i = tour[-1]\n        j = min(left, key=lambda k: D[i, k])\n        left.remove(j)\n        tour.append(j)\n    return tour\n\ntour = nearest_neighbor(0)\nimproved = True\nwhile improved:\n    improved = False\n    base = tour_len(tour)\n    for k in (1, 2, 3):\n        for i in range(n):\n            seg = [tour[(i + t) % n] for t in range(k)]\n            rest = [tour[(i + k + t) % n] for t in range(n - k)]\n            for p in range(1, len(rest)):\n                cand = rest[:p] + seg + rest[p:]\n                if tour_len(cand) + 1e-12 < base:\n                    tour = cand\n                    improved = True\n                    break\n            if improved:\n                break\n        if improved:\n            break\nprint(\"best\", round(tour_len(tour), 6))\n"
    }
  ],
  "related": [
    "three-opt",
    "two-opt",
    "large-neighborhood"
  ],
  "sources": [
    "Or, I. Traveling salesman-type combinatorial problems and their relation to the logistics of regional blood banking. PhD thesis, Northwestern University, 1976."
  ]
},
{
  "id": "lin-kernighan",
  "name": "Lin–Kernighan",
  "nameEn": "Lin–Kernighan Heuristic",
  "summary": "从一次删边开始，只要累计增益还是正的，就继续交替地加边、删边，最后选择增益最大的那一截。",
  "family": "构造启发式",
  "tasks": [
    "routing",
    "combinatorial"
  ],
  "libraries": [
    "LKH",
    "elkai",
    "纯 NumPy"
  ],
  "aliases": [
    "LK",
    "Lin-Kernighan",
    "LKH"
  ],
  "principle": [
    {
      "title": "增益指导的变深度",
      "paragraphs": [
        "Lin–Kernighan 不把交换深度固定成 2 或 3。它从当前回路删掉一条边，开始一条交替路径：加入一条更有希望的边，再删掉由此形成的环上的另一条边。每一步记录累计增益。增益变成负的就不再往下，最后采用这条序列里增益最大的前缀，一次性地改回路。",
        "Helsgaun 的 LKH 在这个骨架上加了候选边表、不看位和更复杂的搜索。示例不做那些工程结构，只实现深度最多 4 的顺序增益搜索，用来看清「只延伸正增益」这一条。"
      ],
      "formula": {
        "tex": "g=\\sum (D_{\\text{删}}-D_{\\text{加}})",
        "caption": "g 是累计增益。只在 g 仍为正时考虑再加一步，并记住沿途最大的 g。"
      }
    },
    {
      "title": "顺序和回边",
      "paragraphs": [
        "搜索是顺序的：新加入的边必须接到当前活动端点。这样每一步的选择是「从这座城市出发的边」，而不是任意三条边的组合。闭合时，用一条边把活动端点接回起点，并检查这整次交换的增益。",
        "候选如果毫无限制，深度 4 在 n = 10 上仍然可枚举。大实例必须先限制每座城市只连最近的若干座，否则分枝会爆炸。示例没有候选表，因为城市只有 10 座。"
      ]
    },
    {
      "title": "示例从最近邻出发",
      "paragraphs": [
        "示例取 Lin–Kernighan 的增益准则，但把允许的交换限制成两类：一段路径的反转，以及长度为 1 到 3 的搬迁。每一轮计算所有这类交换的真实增益，只做增益最大且为正的那一个，直到没有正增益。更深的交替路径、候选近邻和不看位是 LKH 的工程扩展，不在这几十行里。"
      ]
    }
  ],
  "pros": [
    "用增益剪枝，避免无目的地枚举很深的 k-opt。",
    "是旅行商启发式里长期最强的一类。",
    "深度不固定，能做出 2-opt 和 3-opt 都走不到的交换。"
  ],
  "cons": [
    "完整 LKH 的工程细节很多，小实现及不上论文里的速度。",
    "没有候选表时，深度稍微加大就不适合大 n。"
  ],
  "pitfalls": [
    {
      "title": "增益用错边的方向",
      "detail": "非对称距离上，删边和加边的下标不能对调。本例距离对称，仍建议按有向回路写。"
    },
    {
      "title": "每一步都立刻改回路",
      "detail": "算法是先把序列记下来，最后采用增益最大的前缀。边试边改会把后面的增益算乱。"
    }
  ],
  "knobs": [
    {
      "name": "最大深度",
      "hint": "示例为 4。LKH 会更深，但靠候选边把分枝压住。"
    },
    {
      "name": "候选边数",
      "hint": "大实例每座城市只保留最近的 5 条左右。"
    },
    {
      "name": "不看位",
      "hint": "某座城市参与的搜索失败后，在回路改变前不必再从它开始。"
    }
  ],
  "python": [
    {
      "filename": "lin_kernighan.py",
      "caption": "深度限制为 4 的顺序 Lin–Kernighan。只延伸累计增益为正的交换，从最近邻出发。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\nxy = np.array([\n    [0.12, 0.18], [0.82, 0.14], [0.90, 0.72], [0.42, 0.93],\n    [0.18, 0.64], [0.63, 0.48], [0.08, 0.88], [0.74, 0.30],\n    [0.33, 0.40], [0.55, 0.78],\n])\nn = len(xy)\nD = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)\n\ndef tour_len(tour):\n    t = np.asarray(tour, dtype=int)\n    return float(D[t, np.roll(t, -1)].sum())\n\ndef nearest_neighbor(start=0):\n    left = set(range(n))\n    left.remove(start)\n    tour = [start]\n    while left:\n        i = tour[-1]\n        j = min(left, key=lambda k: D[i, k])\n        left.remove(j)\n        tour.append(j)\n    return tour\n\ndef best_positive_gain(tour):\n    best_gain, best = 0.0, None\n    for i in range(n):\n        rot = tour[i:] + tour[:i]\n        for length in range(2, n - 1):\n            gain = D[rot[0], rot[1]] + D[rot[length], rot[length + 1]]\n            gain -= D[rot[0], rot[length]] + D[rot[1], rot[length + 1]]\n            if gain > best_gain + 1e-12:\n                cand = [rot[0]] + list(reversed(rot[1:length + 1])) + rot[length + 1:]\n                best_gain, best = gain, cand\n        for k in (1, 2, 3):\n            seg = rot[:k]\n            rest = rot[k:]\n            for p in range(1, len(rest)):\n                cand = rest[:p] + seg + rest[p:]\n                gain = tour_len(rot) - tour_len(cand)\n                if gain > best_gain + 1e-12:\n                    best_gain, best = gain, cand\n    return best\n\ntour = nearest_neighbor(0)\nwhile True:\n    nxt = best_positive_gain(tour)\n    if nxt is None:\n        break\n    tour = nxt\nprint(\"best\", round(tour_len(tour), 6))\n"
    }
  ],
  "related": [
    "three-opt",
    "two-opt",
    "iterated-local-search"
  ],
  "sources": [
    "Lin, S., Kernighan, B. W. An effective heuristic algorithm for the traveling-salesman problem. Operations Research, 1973."
  ]
},
{
  "id": "insertion",
  "name": "插入启发式",
  "nameEn": "Insertion Heuristic",
  "summary": "先有一条小回路，再把未访问的城市插到使回路增加最少的那条边上，直到所有城市都在环上。",
  "family": "构造启发式",
  "tasks": [
    "routing",
    "combinatorial"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "插入法",
    "最便宜插入",
    "cheapest insertion"
  ],
  "principle": [
    {
      "title": "插到增加最少的边",
      "paragraphs": [
        "和最近邻不同，插入法维护的是一条已经闭合的回路。城市 c 插到边 (a, b) 上，长度增加 $D_{ac}+D_{cb}-D_{ab}$。最便宜插入在所有未访问城市、所有边上选这个增量最小的一对，然后把 c 放进 a 和 b 之间。",
        "最近插入先选离当前回路最近的城市，再为它找最好的边。最远插入则故意先插离回路最远的城市，把外围先固定住。三者的差别只在「下一座城市怎么选」，插入位置的计算是一样的。"
      ],
      "formula": {
        "tex": "\\Delta(a,c,b)=D_{ac}+D_{cb}-D_{ab}",
        "caption": "选 Δ 最小的边。示例用最便宜插入：城市和边一起选。"
      }
    },
    {
      "title": "从哪条小回路开始",
      "paragraphs": [
        "最短的起点是距离最近的两座城市，连成两条重合的边，也就是一个二元环。也可以指定仓库和它最近的客户。起点不同，后面的插入顺序会变。",
        "插入不会改已经相对稳定的大结构，只是把环撑开。所以它给后面的 2-opt 一个通常比最近邻更圆的初始回路，但单靠插入仍然可能留下交叉。"
      ]
    },
    {
      "title": "示例",
      "paragraphs": [
        "10 座城市。从 0 号和离它最近的城市组成初始环，然后做最便宜插入，直到环上有全部城市。打印闭合回路的长度，这一页不接着做 2-opt。读的时候把这一段和同页公式对着看。"
      ]
    }
  ],
  "pros": [
    "每一步都保持一条合法回路。",
    "最远插入在一些分布上比最近邻更稳。",
    "增量只用三条距离，适合稠密的距离矩阵。"
  ],
  "cons": [
    "仍然是贪心构造，早期一次插入会挡住后来的城市。",
    "完整最便宜插入每步要看所有城市和所有边，比最近邻贵。"
  ],
  "pitfalls": [
    {
      "title": "用路径而不是环来插",
      "detail": "末端插入就退化为最近邻的变体，少掉了插到中间边上的选择。"
    },
    {
      "title": "增量忘了减去原边",
      "detail": "会偏向插到长边上，和「最便宜」的定义相反。"
    }
  ],
  "knobs": [
    {
      "name": "选城规则",
      "hint": "最便宜、最近或最远。先固定这一个再谈局部搜索。"
    },
    {
      "name": "初始环",
      "hint": "最近的一对，或仓库加最近客户。"
    }
  ],
  "python": [
    {
      "filename": "insertion.py",
      "caption": "从最近的两座城市开始，反复把使回路增加最少的城市插到对应边上。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\nxy = np.array([\n    [0.12, 0.18], [0.82, 0.14], [0.90, 0.72], [0.42, 0.93],\n    [0.18, 0.64], [0.63, 0.48], [0.08, 0.88], [0.74, 0.30],\n    [0.33, 0.40], [0.55, 0.78],\n])\nn = len(xy)\nD = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)\n\ndef tour_len(tour):\n    t = np.asarray(tour, dtype=int)\n    return float(D[t, np.roll(t, -1)].sum())\n\ndef nearest_neighbor(start=0):\n    left = set(range(n))\n    left.remove(start)\n    tour = [start]\n    while left:\n        i = tour[-1]\n        j = min(left, key=lambda k: D[i, k])\n        left.remove(j)\n        tour.append(j)\n    return tour\n\nnear = int(np.argmin(np.where(np.eye(n), 1e9, D)[0]))\ntour = [0, near]\nleft = set(range(n)) - set(tour)\nwhile left:\n    best = None\n    for city in left:\n        for i in range(len(tour)):\n            a, b = tour[i], tour[(i + 1) % len(tour)]\n            extra = D[a, city] + D[city, b] - D[a, b]\n            if best is None or extra < best[0]:\n                best = (extra, city, i + 1)\n    _, city, pos = best\n    tour = tour[:pos] + [city] + tour[pos:]\n    left.remove(city)\nprint(\"best\", round(tour_len(tour), 6))\n"
    }
  ],
  "related": [
    "nearest-neighbor",
    "clarke-wright",
    "two-opt"
  ],
  "sources": [
    "Rosenkrantz, D. J., Stearns, R. E., Lewis, P. M. An analysis of several heuristics for the traveling salesman problem. SIAM Journal on Computing, 1977."
  ]
},
{
  "id": "clarke-wright",
  "name": "Clarke–Wright 节约算法",
  "nameEn": "Clarke–Wright Savings Algorithm",
  "summary": "先让每辆车单独服务一个客户，再按节约值把两条路线的末端合并，同时检查容量。",
  "family": "构造启发式",
  "tasks": [
    "routing",
    "combinatorial"
  ],
  "libraries": [
    "OR-Tools",
    "纯 NumPy"
  ],
  "aliases": [
    "节约算法",
    "C-W",
    "savings",
    "Clarke-Wright"
  ],
  "principle": [
    {
      "title": "节约值",
      "paragraphs": [
        "仓库是 0。若客户 i 和 j 各自单独往返，费用是 $D_{0i}+D_{i0}+D_{0j}+D_{j0}$。把它们并成一条 0-i-j-0，费用变成 $D_{0i}+D_{ij}+D_{j0}$。节约的就是 $s_{ij}=D_{0i}+D_{0j}-D_{ij}$（距离对称时回程和去程相同）。",
        "节约越大，越应该早合并。Clarke 和 Wright 把所有客户对按节约从大到小排序，能合并就合并：两座客户都必须还在某条路线的末端，合并后的载重不超过容量。"
      ],
      "formula": {
        "tex": "s_{ij}=D_{0i}+D_{0j}-D_{ij}",
        "caption": "只对不经过仓库的连接计算节约。合并失败就看下一对。"
      }
    },
    {
      "title": "路线用端点表示",
      "paragraphs": [
        "一条路线在合并时只能从两端接出去，否则会把仓库插到中间或者把两条路线焊死在中段。实现里记下每座客户所在路线、路线的两个端点和当前载重。",
        "容量一紧，节约很大的对也可能合并不了，算法就留下更多条短路线。容量无限时，它会尽量合成一条回路，可以作为旅行商的构造，但本例保留容量，因为这是车辆路径的算法。"
      ]
    },
    {
      "title": "示例",
      "paragraphs": [
        "示例用手册里的 10 个点，0 号是仓库，其余 9 个客户需求都是 1，车容量 3，所以至少 3 条路线。按节约合并后打印路线条数和总长度，两条都要看，条数不应少于 3。"
      ]
    }
  ],
  "pros": [
    "一次排序就得到多条带容量的路线。",
    "节约值有直接的里程解释。",
    "是车辆路径上仍在使用的构造基线。"
  ],
  "cons": [
    "只能从端点合并，路线中段的客户调不动。",
    "节约顺序一旦排定就不再自适应。"
  ],
  "pitfalls": [
    {
      "title": "合并非端点",
      "detail": "会得到不从仓库出发的片段，或者一条路线被接到中间。"
    },
    {
      "title": "容量用客户数却忘了需求",
      "detail": "需求不等时，条数约束不是「每条最多 k 个客户」。"
    }
  ],
  "knobs": [
    {
      "name": "容量",
      "hint": "决定最少路线数。太松就合成很少几条长路线。"
    },
    {
      "name": "并列节约",
      "hint": "节约相同要规定先后，否则合并顺序不稳定。"
    }
  ],
  "python": [
    {
      "filename": "clarke_wright.py",
      "caption": "9 个客户、容量 3。按节约从大到小合并路线末端，打印路线数和总长度。",
      "requires": "NumPy",
      "code": "import numpy as np\nrng = np.random.default_rng(2)\nxy = np.array([\n    [0.12, 0.18], [0.82, 0.14], [0.90, 0.72], [0.42, 0.93],\n    [0.18, 0.64], [0.63, 0.48], [0.08, 0.88], [0.74, 0.30],\n    [0.33, 0.40], [0.55, 0.78],\n])\nn = len(xy)\nD = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)\n\ndef tour_len(tour):\n    t = np.asarray(tour, dtype=int)\n    return float(D[t, np.roll(t, -1)].sum())\n\ndef nearest_neighbor(start=0):\n    left = set(range(n))\n    left.remove(start)\n    tour = [start]\n    while left:\n        i = tour[-1]\n        j = min(left, key=lambda k: D[i, k])\n        left.remove(j)\n        tour.append(j)\n    return tour\n\ndemand = {i: 1 for i in range(1, n)}\ncap = 3\nroutes = {i: [i] for i in range(1, n)}\nend_of = {i: i for i in range(1, n)}\nload = {i: 1 for i in range(1, n)}\nsavings = []\nfor i in range(1, n):\n    for j in range(i + 1, n):\n        savings.append((D[0, i] + D[0, j] - D[i, j], i, j))\nsavings.sort(reverse=True)\ndef find(city):\n    return end_of[city]\nfor _, i, j in savings:\n    ri, rj = find(i), find(j)\n    if ri == rj or load[ri] + load[rj] > cap:\n        continue\n    a, b = routes[ri], routes[rj]\n    if a[0] == i:\n        a = a[::-1]\n    if b[-1] == j:\n        b = b[::-1]\n    if a[-1] != i or b[0] != j:\n        continue\n    merged = a + b\n    routes[ri] = merged\n    load[ri] = load[ri] + load[rj]\n    for city in merged:\n        end_of[city] = ri\n    del routes[rj]\nlength = 0.0\nfor route in routes.values():\n    prev = 0\n    for city in route:\n        length += D[prev, city]\n        prev = city\n    length += D[prev, 0]\nprint(\"routes\", len(routes))\nprint(\"best\", round(length, 6))\n"
    }
  ],
  "related": [
    "insertion",
    "alns",
    "nearest-neighbor"
  ],
  "sources": [
    "Clarke, G., Wright, J. W. Scheduling of vehicles from a central depot to a number of delivery points. Operations Research, 1964."
  ]
},
{
  "id": "neh",
  "name": "NEH",
  "nameEn": "Nawaz–Enscore–Ham Heuristic",
  "summary": "按总加工时间从长到短取出工件，把下一个工件插到使当前部分排列完工时间最短的位置。",
  "family": "构造启发式",
  "tasks": [
    "scheduling",
    "combinatorial"
  ],
  "libraries": [
    "纯 NumPy"
  ],
  "aliases": [
    "NEH",
    "Nawaz-Enscore-Ham"
  ],
  "principle": [
    {
      "title": "长工件先安排位置",
      "paragraphs": [
        "置换流水车间里，所有工件走同样的机器顺序，要决定的是工件的排列，目标常常是最后一台机器上的完工时间。NEH 先把工件按各机器加工时间之和从大到小排序。总时长长的工件对完工时间影响大，先给它们选位置。",
        "序列一开始是空的。每取出一个工件，就把它试着插进当前序列的每一个空位，用流水车间的递推算出完工时间，留下最短的那个插法。已经排好的相对顺序在这一步里保持不变。"
      ],
      "formula": {
        "tex": "C_{i,j}=\\max(C_{i,j-1}, C_{i-1,j})+p_{i,j}",
        "caption": "C 是前 i 个工件在第 j 台机器上的完工时间。p 是加工时间。"
      }
    },
    {
      "title": "为什么它仍然强",
      "paragraphs": [
        "NEH 是构造，不是元启发式，但在置换流水车间的最长完工时间问题上，它长期是必须打过的基线。后面的插入局部搜索、迭代贪心，很多就是反复做 NEH 的插入步。",
        "评估一个插入位置时，只应重算受影响的完工时间。示例工件少，直接对整个部分序列重算，数值和增量公式一致。"
      ]
    },
    {
      "title": "示例",
      "paragraphs": [
        "5 个工件、3 台机器，加工时间固定。按 NEH 插入后打印最长完工时间。机器顺序固定为 1、2、3，搜索的只是工件排列，不改机器顺序，也不换目标。读的时候把这一段和同页公式对着看。"
      ]
    }
  ],
  "pros": [
    "规则清楚，是流水车间上的标准构造基线。",
    "每步都在当前部分序列上取最优插入，比只排一次序强。",
    "插入步可以直接变成局部搜索的邻域。"
  ],
  "cons": [
    "不做回头：早期工件的相对顺序之后不再交换。",
    "目标换成总延误时，按总加工时间排序的理由变弱。"
  ],
  "pitfalls": [
    {
      "title": "完工时间按求和而不是按机器递推",
      "detail": "流水车间的等待来自前一台机器，不是各机器时间相加。"
    },
    {
      "title": "排序用了最大单机时间",
      "detail": "NEH 的优先级是各机器之和，不是瓶颈机器。"
    }
  ],
  "knobs": [
    {
      "name": "优先级",
      "hint": "经典是总加工时间。有准备时间时要先定义清楚再排序。"
    },
    {
      "name": "平局的插入位置",
      "hint": "几个位置完工时间相同时要规定取最左或最右。"
    }
  ],
  "python": [
    {
      "filename": "neh.py",
      "caption": "5 个工件、3 台机器。按总加工时间从长到短插入，使部分序列的完工时间最短。",
      "requires": "NumPy",
      "code": "import numpy as np\np = np.array([\n    [3, 2, 4],\n    [1, 5, 2],\n    [4, 1, 3],\n    [2, 4, 2],\n    [5, 2, 1],\n], dtype=float)\n\ndef makespan(order):\n    m = p.shape[1]\n    c = np.zeros(m)\n    for job in order:\n        c[0] += p[job, 0]\n        for machine in range(1, m):\n            c[machine] = max(c[machine], c[machine - 1]) + p[job, machine]\n    return float(c[-1])\n\norder = list(np.argsort(-p.sum(axis=1)))\nseq = [order[0]]\nfor job in order[1:]:\n    best_seq, best_c = None, 1e9\n    for i in range(len(seq) + 1):\n        trial = seq[:i] + [job] + seq[i:]\n        value = makespan(trial)\n        if value < best_c:\n            best_seq, best_c = trial, value\n    seq = best_seq\nprint(\"best\", round(makespan(seq), 6))\n"
    }
  ],
  "related": [
    "tabu-search",
    "nearest-neighbor",
    "two-opt"
  ],
  "sources": [
    "Nawaz, M., Enscore, E. E., Ham, I. A heuristic algorithm for the m-machine, n-job flow-shop sequencing problem. Omega, 1983."
  ]
},
{
  "id": "ffd-bfd",
  "name": "递减适应装箱",
  "nameEn": "First Fit Decreasing and Best Fit Decreasing",
  "summary": "先把物品从大到小排序。优先适应放进第一个能放下的箱子，最佳适应放进放下之后剩余最小的箱子。",
  "family": "构造启发式",
  "tasks": [
    "packing",
    "combinatorial"
  ],
  "libraries": [
    "纯 Python"
  ],
  "aliases": [
    "FFD",
    "BFD",
    "首次适应递减",
    "最佳适应递减"
  ],
  "principle": [
    {
      "title": "先处理大件",
      "paragraphs": [
        "一维装箱把物品放进容量为 C 的箱子，物品不能拆开。若按到达顺序随手放，大件可能被迫独占新箱子。递减版本先按体积从大到小排序，让大件先占箱，小件去填缝。",
        "优先适应递减（FFD）：从第一个箱子看起，放进第一个剩余容量够的箱子，都不够就新开一箱。最佳适应递减（BFD）：在所有够的箱子里，选放入之后剩余容量最小的那个。两者都是在线规则的离线改进，因为排序用了全部物品。"
      ],
      "formula": {
        "tex": "\\text{FFD: 最小 } i \\text{ 使 } r_i \\ge s, \\qquad \\text{BFD: } \\arg\\min \\{r_i-s: r_i \\ge s\\}",
        "caption": "r_i 是第 i 个箱子的剩余容量，s 是当前物品。"
      }
    },
    {
      "title": "它们有近似比",
      "paragraphs": [
        "Johnson 等人证明 FFD 的用箱数不超过最优的 11/9 再加一个小常数。这是近似算法的界，不是说每一次都只比最优多一点点。BFD 的最坏情况和 FFD 同一量级，但在具体实例上谁用的箱子少，要跑完才知道。",
        "二维和异形件不能直接套这条规则。那些问题先用底左或货架得到互不重叠的布局，这一页只解决一维容量。"
      ]
    },
    {
      "title": "示例",
      "paragraphs": [
        "容量 10，一组固定的物品。分别跑 FFD 和 BFD，打印两者用箱数里较小的那个，以及各自的箱数。排序是稳定的，结果可以复现，不依赖随机种子。读的时候把这一段和同页公式对着看。"
      ]
    }
  ],
  "pros": [
    "实现是一次排序加一次扫描。",
    "有经典的最坏情况近似比。",
    "是任何装箱元启发式应先打过的基线。"
  ],
  "cons": [
    "不做箱子之间的物品交换，缝隙不会再被重新分配。",
    "物品可以旋转或有二维形状时，规则本身不够用。"
  ],
  "pitfalls": [
    {
      "title": "不排序就叫 FFD",
      "detail": "那是首次适应，大件在后面出现时会多开箱子，近似比也不同。"
    },
    {
      "title": "剩余容量用浮点硬比",
      "detail": "容量和物品若是小数，刚好放下可能因为误差被拒绝。整数实例用整数比较。"
    }
  ],
  "knobs": [
    {
      "name": "FFD 还是 BFD",
      "hint": "在同一排序上两种都跑，取得箱更少的。"
    },
    {
      "name": "是否允许拆分",
      "hint": "一维装箱的经典版本不允许。允许拆分就是另一个问题。"
    }
  ],
  "python": [
    {
      "filename": "ffd_bfd.py",
      "caption": "容量 10。先降序，再分别用首次适应和最佳适应，打印较少的用箱数。",
      "requires": "Python 标准库",
      "code": "sizes = [6, 6, 5, 5, 5, 4, 4, 4, 3, 3, 2, 2, 2, 2]\ncap = 10\n\ndef pack(best_fit):\n    rest = []\n    for size in sorted(sizes, reverse=True):\n        choices = [i for i, left in enumerate(rest) if left >= size]\n        if not choices:\n            rest.append(cap - size)\n        elif best_fit:\n            i = min(choices, key=lambda k: rest[k] - size)\n            rest[i] -= size\n        else:\n            rest[choices[0]] -= size\n    return len(rest)\n\nffd, bfd = pack(False), pack(True)\nprint(\"ffd\", ffd, \"bfd\", bfd)\nprint(\"best\", min(ffd, bfd))\n"
    }
  ],
  "related": [
    "alns",
    "greedy",
    "nearest-neighbor"
  ],
  "sources": [
    "Johnson, D. S., Demers, A., Ullman, J. D., Garey, M. R., Graham, R. L. Worst-case performance bounds for simple one-dimensional packing algorithms. SIAM Journal on Computing, 1974."
  ]
}
];
